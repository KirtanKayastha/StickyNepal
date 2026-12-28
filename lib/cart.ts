import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import type { CartDTO, CartLineDTO } from "./types";
import { calculateShipping, FREE_SHIPPING_THRESHOLD_PAISA } from "./shipping";
import { sellingPricePaisa } from "./products";

export const CART_COOKIE = "sn_cart";

/** Shared message for any attempt to buy an item whose price is still to be announced. */
export function priceTbaError(name?: string): string {
  return name
    ? `"${name}" is priced TBA (to be announced) and can't be ordered yet.`
    : "This item is priced TBA (to be announced) and can't be ordered yet.";
}

export const cartInclude = {
  items: {
    include: {
      product: {
        include: {
          category: true,
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          variants: { include: { inventory: true } }
        }
      },
      variant: { include: { inventory: true } }
    },
    orderBy: { createdAt: "asc" }
  }
} satisfies Prisma.CartInclude;

export type CartWithRelations = Prisma.CartGetPayload<{ include: typeof cartInclude }>;

export function buildCartDTO(cart: CartWithRelations): CartDTO {
  const items: CartLineDTO[] = cart.items.map((item) => {
    const p = item.product;
    const variant = item.variant;
    // A line whose product went back to "Price TBA" keeps its last price for display
    // but is flagged unavailable so it can't be carried into checkout.
    const livePrice = sellingPricePaisa(p, variant);
    const unitPricePaisa = livePrice ?? item.unitPricePaisa;
    const stock = variant?.inventory?.quantity ?? 0;
    const maxQuantity = stock;
    const available =
      p.status === "ACTIVE" &&
      livePrice != null &&
      (p.variants.length === 0 || (variant != null && variant.productId === p.id)) &&
      stock >= item.quantity;
    const lineTotalPaisa = unitPricePaisa * item.quantity;
    return {
      id: item.id,
      productId: p.id,
      slug: p.slug,
      name: p.name,
      image: p.images[0]?.url ?? "",
      categoryName: p.category.name,
      categorySlug: p.category.slug,
      variantId: variant?.id ?? null,
      variantLabel: variant?.label ?? null,
      sku: variant?.sku ?? p.sku,
      unitPricePaisa,
      quantity: item.quantity,
      maxQuantity,
      lineTotalPaisa,
      available,
      priceTba: livePrice == null
    };
  });

  const subtotalPaisa = items.reduce((sum, i) => sum + i.lineTotalPaisa, 0);
  // Cart uses the lowest province rate as a "from" estimate; exact fee is set at checkout.
  const shippingEstimatePaisa = subtotalPaisa > 0 ? calculateShipping(subtotalPaisa, "Bagmati Province") : 0;

  return {
    id: cart.id,
    items,
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
    subtotalPaisa,
    shippingEstimatePaisa,
    totalEstimatePaisa: subtotalPaisa + shippingEstimatePaisa,
    freeShippingThresholdPaisa: FREE_SHIPPING_THRESHOLD_PAISA
  };
}

export async function getOrCreateCart(cartId?: string | null) {
  if (cartId) {
    const found = await prisma.cart.findUnique({ where: { id: cartId } });
    if (found) return found;
  }
  return prisma.cart.create({ data: {} });
}

export async function loadCartDTO(cartId: string): Promise<CartDTO | null> {
  const cart = await prisma.cart.findUnique({ where: { id: cartId }, include: cartInclude });
  return cart ? buildCartDTO(cart) : null;
}

type CartMutationResult =
  | { ok: true; cart: CartDTO; cartId: string }
  | { ok: false; error: string; status: number };

export async function addToCart(
  cartId: string | null | undefined,
  input: { productId: string; variantId?: string | null; quantity: number }
): Promise<CartMutationResult> {
  const cart = await getOrCreateCart(cartId);
  const product = await prisma.product.findUnique({
    where: { id: input.productId },
    include: { variants: { include: { inventory: true } } }
  });
  if (!product || product.status !== "ACTIVE") {
    return { ok: false, error: "This product is no longer available.", status: 404 };
  }
  if (product.pricePaisa == null) {
    return { ok: false, error: priceTbaError(product.name), status: 409 };
  }

  let variant = null as (typeof product.variants)[number] | null;
  if (product.variants.length > 0) {
    variant = input.variantId
      ? product.variants.find((v) => v.id === input.variantId) ?? null
      : product.variants.find((v) => v.isDefault) ?? product.variants[0] ?? null;
    if (!variant) return { ok: false, error: "Please choose a valid option for this product.", status: 400 };
  }

  const qty = input.quantity;
  if (qty < 1 || qty > 10) return { ok: false, error: "Quantity must be between 1 and 10.", status: 400 };

  const existing = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, productId: product.id, variantId: variant?.id ?? null }
  });

  const stock = variant?.inventory?.quantity ?? 0;
  if (!variant || stock <= 0) return { ok: false, error: "That option is out of stock.", status: 409 };
  const nextQty = (existing?.quantity ?? 0) + qty;
  if (nextQty > stock) {
    return { ok: false, error: `Only ${stock} left in stock for this option.`, status: 409 };
  }
  if (nextQty > 10) return { ok: false, error: "Maximum 10 units per option per order.", status: 400 };

  const unitPricePaisa = sellingPricePaisa(product, variant) ?? 0;
  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + qty, unitPricePaisa }
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: product.id,
        variantId: variant?.id ?? null,
        quantity: qty,
        unitPricePaisa
      }
    });
  }

  const dto = await loadCartDTO(cart.id);
  if (!dto) return { ok: false, error: "Could not load bag.", status: 500 };
  return { ok: true, cart: dto, cartId: cart.id };
}

export async function updateCartItem(
  cartId: string,
  itemId: string,
  quantity: number
): Promise<CartMutationResult> {
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId },
    include: {
      product: { include: { variants: { include: { inventory: true } } } },
      variant: { include: { inventory: true } }
    }
  });
  if (!item) return { ok: false, error: "Item not found in your bag.", status: 404 };

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  } else {
    const stock = item.variant?.inventory?.quantity ?? 0;
    const unitPricePaisa = sellingPricePaisa(item.product, item.variant);
    if (unitPricePaisa == null) {
      return { ok: false, error: priceTbaError(item.product.name), status: 409 };
    }
    if (quantity > stock) {
      return { ok: false, error: `Only ${stock} left in stock for this option.`, status: 409 };
    }
    if (quantity > 10) return { ok: false, error: "Maximum 10 units per option per order.", status: 400 };
    await prisma.cartItem.update({ where: { id: item.id }, data: { quantity, unitPricePaisa } });
  }

  const dto = await loadCartDTO(cartId);
  if (!dto) return { ok: false, error: "Could not load bag.", status: 500 };
  return { ok: true, cart: dto, cartId };
}

export async function removeCartItem(cartId: string, itemId: string): Promise<CartMutationResult> {
  await prisma.cartItem.deleteMany({ where: { id: itemId, cartId } });
  const dto = await loadCartDTO(cartId);
  if (!dto) return { ok: false, error: "Could not load bag.", status: 500 };
  return { ok: true, cart: dto, cartId };
}
