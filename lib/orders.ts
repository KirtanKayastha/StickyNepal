import crypto from "node:crypto";
import type { z } from "zod";
import { prisma } from "./db";
import { cartInclude, priceTbaError } from "./cart";
import { sellingPricePaisa } from "./products";
import { calculateShipping } from "./shipping";
import { getPaymentAdapter } from "./payments";
import type { checkoutSchema } from "./validations";

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export class OrderError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "OrderError";
    this.status = status;
  }
}

const ORDER_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomCode(length: number): string {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) out += ORDER_CHARS[bytes[i] % ORDER_CHARS.length];
  return out;
}

function newOrderNumber(): string {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `SN-${yy}${mm}${dd}-${randomCode(4)}`;
}

export async function createOrderFromCart(cartId: string | null | undefined, input: CheckoutInput) {
  if (!cartId) throw new OrderError("Your bag is empty. Add something first.", 400);

  const adapter = getPaymentAdapter(input.paymentMethod);
  if (!adapter) throw new OrderError("Unknown payment method.", 400);
  if (!adapter.isEnabled()) {
    throw new OrderError(adapter.disabledReason() || "That payment method is not available right now.", 400);
  }

  const cart = await prisma.cart.findUnique({ where: { id: cartId }, include: cartInclude });
  if (!cart || cart.items.length === 0) throw new OrderError("Your bag is empty. Add something first.", 400);

  type Line = {
    cartItemId: string;
    productId: string;
    variantId: string | null;
    name: string;
    slug: string;
    image: string | null;
    variantLabel: string | null;
    sku: string;
    unitPricePaisa: number;
    quantity: number;
    lineTotalPaisa: number;
  };

  const lines: Line[] = [];
  for (const item of cart.items) {
    const p = item.product;
    if (p.status !== "ACTIVE") {
      throw new OrderError(`"${p.name}" is no longer available. Please remove it from your bag.`, 409);
    }
    const variant = item.variant;
    if (p.variants.length > 0 && (!variant || variant.productId !== p.id)) {
      throw new OrderError(`Please re-select an option for "${p.name}".`, 409);
    }
    const quantity = item.quantity;
    const stock = variant?.inventory?.quantity ?? 0;
    if (stock < quantity) {
      throw new OrderError(
        stock <= 0
          ? `"${p.name}"${variant ? ` (${variant.label})` : ""} just went out of stock.`
          : `Only ${stock} left of "${p.name}"${variant ? ` (${variant.label})` : ""}. Please update your bag.`,
        409
      );
    }
    const unitPricePaisa = sellingPricePaisa(p, variant);
    if (unitPricePaisa == null) {
      throw new OrderError(`${priceTbaError(p.name)} Please remove it from your bag.`, 409);
    }
    lines.push({
      cartItemId: item.id,
      productId: p.id,
      variantId: variant?.id ?? null,
      name: p.name,
      slug: p.slug,
      image: p.images[0]?.url ?? null,
      variantLabel: variant?.label ?? null,
      sku: variant?.sku ?? p.sku,
      unitPricePaisa,
      quantity,
      lineTotalPaisa: unitPricePaisa * quantity
    });
  }

  const subtotalPaisa = lines.reduce((s, l) => s + l.lineTotalPaisa, 0);
  const shippingPaisa = calculateShipping(subtotalPaisa, input.province);
  const totalPaisa = subtotalPaisa + shippingPaisa;

  const orderNumber = newOrderNumber();
  const accessToken = crypto.randomBytes(24).toString("hex");

  const paymentResult = await adapter.initiate({
    orderNumber,
    amountPaisa: totalPaisa,
    customerName: input.fullName,
    customerEmail: input.email,
    customerPhone: input.phone
  });

  const order = await prisma.$transaction(async (tx) => {
    // Re-check stock atomically and decrement inventory inside the transaction.
    for (const line of lines) {
      if (!line.variantId) continue;
      const updated = await tx.inventory.updateMany({
        where: { variantId: line.variantId, quantity: { gte: line.quantity } },
        data: { quantity: { decrement: line.quantity } }
      });
      if (updated.count === 0) {
        throw new OrderError(`"${line.name}" just sold out. Please update your bag and try again.`, 409);
      }
    }

    const address = await tx.address.create({
      data: {
        fullName: input.fullName,
        phone: input.phone,
        province: input.province,
        district: input.district,
        city: input.city,
        addressLine: input.addressLine
      }
    });

    const created = await tx.order.create({
      data: {
        orderNumber,
        accessToken,
        cartId: cart.id,
        addressId: address.id,
        customerName: input.fullName,
        phone: input.phone,
        email: input.email.toLowerCase(),
        province: input.province,
        district: input.district,
        city: input.city,
        addressLine: input.addressLine,
        notes: input.notes,
        subtotalPaisa,
        shippingPaisa,
        totalPaisa,
        status: paymentResult.orderStatus,
        paymentMethod: adapter.id,
        paymentStatus: paymentResult.paymentStatus,
        items: {
          create: lines.map((l) => ({
            productId: l.productId,
            variantId: l.variantId,
            name: l.name,
            slug: l.slug,
            image: l.image,
            variantLabel: l.variantLabel,
            sku: l.sku,
            unitPricePaisa: l.unitPricePaisa,
            quantity: l.quantity,
            lineTotalPaisa: l.lineTotalPaisa
          }))
        },
        payments: {
          create: {
            provider: adapter.id,
            status: paymentResult.paymentStatus,
            amountPaisa: totalPaisa,
            reference: paymentResult.reference,
            metadata: JSON.stringify(paymentResult.metadata ?? {})
          }
        }
      },
      include: { items: true }
    });

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return created;
  });

  return {
    orderNumber: order.orderNumber,
    accessToken: order.accessToken,
    orderStatus: order.status,
    paymentStatus: order.paymentStatus,
    totalPaisa: order.totalPaisa
  };
}
