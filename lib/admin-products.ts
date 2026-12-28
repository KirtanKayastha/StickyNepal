import { Prisma } from "@prisma/client";
import type { z } from "zod";
import { prisma } from "./db";
import type { productSchema } from "./validations";

export type ProductInput = z.infer<typeof productSchema>;

export class AdminError extends Error {
  status: number;
  field?: string;
  constructor(message: string, status = 400, field?: string) {
    super(message);
    this.name = "AdminError";
    this.status = status;
    this.field = field;
  }
}

const toPaisa = (rupees: number) => Math.round(rupees * 100);

/** Selling/compare/cost price columns for a product, honouring the "Price TBA" switch. */
function productPriceData(input: ProductInput) {
  const tba = input.priceTba || input.priceRupees == null;
  return {
    pricePaisa: tba ? null : toPaisa(input.priceRupees as number),
    costPaisa: input.costRupees != null ? toPaisa(input.costRupees) : null,
    // A struck-through "was" price is meaningless while there is no selling price.
    compareAtPricePaisa: tba || input.compareAtPriceRupees == null ? null : toPaisa(input.compareAtPriceRupees)
  };
}

function variantCostPaisa(v: { costRupees?: number | null }): number | null {
  return v.costRupees != null ? toPaisa(v.costRupees) : null;
}

function specsJson(specs: { key: string; value: string }[]): string {
  const obj: Record<string, string> = {};
  for (const s of specs) {
    if (s.key.trim()) obj[s.key.trim()] = s.value.trim();
  }
  return JSON.stringify(obj);
}

async function assertUniqueSkus(input: ProductInput, excludeProductId?: string) {
  const existingProduct = await prisma.product.findFirst({
    where: {
      sku: input.sku,
      ...(excludeProductId ? { id: { not: excludeProductId } } : {})
    },
    select: { id: true, name: true }
  });
  if (existingProduct) {
    throw new AdminError(`SKU "${input.sku}" is already used by ${existingProduct.name}.`, 409, "sku");
  }
  const variantSkus = input.variants.map((v) => v.sku);
  const existingVariant = await prisma.productVariant.findFirst({
    where: {
      sku: { in: variantSkus },
      ...(excludeProductId ? { productId: { not: excludeProductId } } : {})
    },
    select: { sku: true }
  });
  if (existingVariant) {
    throw new AdminError(`Variant SKU "${existingVariant.sku}" is already in use.`, 409, "variants");
  }
  const upper = variantSkus.map((s) => s.toUpperCase());
  if (new Set(upper).size !== upper.length) {
    throw new AdminError("Variant SKUs must be unique within the product.", 400, "variants");
  }
  if (variantSkus.includes(input.sku) && variantSkus.length > 0) {
    // Allowed technically (different tables) but confusing; block it.
    throw new AdminError("Variant SKUs must differ from the main product SKU.", 400, "variants");
  }
}

function normalizeDefaults<T extends { isDefault: boolean }>(variants: T[]): T[] {
  const hasDefault = variants.some((v) => v.isDefault);
  return variants.map((v, i) => ({ ...v, isDefault: hasDefault ? v.isDefault : i === 0 }));
}

export async function createProduct(input: ProductInput) {
  const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
  if (!category) throw new AdminError("Selected category does not exist.", 400, "categoryId");
  await assertUniqueSkus(input);
  const variants = normalizeDefaults(input.variants);

  return prisma.product.create({
    data: {
      name: input.name,
      slug: input.slug,
      sku: input.sku,
      categoryId: input.categoryId,
      shortDescription: input.shortDescription,
      description: input.description,
      ...productPriceData(input),
      status: input.status,
      isFeatured: input.isFeatured,
      isBestSeller: input.isBestSeller,
      isNew: input.isNew,
      specs: specsJson(input.specs),
      shippingInfo: input.shippingInfo,
      careInfo: input.careInfo,
      images: { create: input.images.map((img, i) => ({ url: img.url, alt: img.alt, sortOrder: i })) },
      variants: {
        create: variants.map((v) => ({
          label: v.label,
          sku: v.sku,
          option1: v.option1,
          option2: v.option2,
          priceDeltaPaisa: toPaisa(v.priceDeltaRupees),
          costPaisa: variantCostPaisa(v),
          isDefault: v.isDefault,
          inventory: { create: { quantity: v.stock, lowStockThreshold: v.lowStockThreshold } }
        }))
      }
    },
    include: { variants: true }
  });
}

export async function updateProduct(id: string, input: ProductInput) {
  const existing = await prisma.product.findUnique({
    where: { id },
    include: { variants: true }
  });
  if (!existing) throw new AdminError("Product not found.", 404);
  const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
  if (!category) throw new AdminError("Selected category does not exist.", 400, "categoryId");
  await assertUniqueSkus(input, id);

  const variants = normalizeDefaults(input.variants);
  const submittedIds = new Set(variants.map((v) => v.id).filter((v): v is string => Boolean(v)));
  for (const subId of submittedIds) {
    if (!existing.variants.some((v) => v.id === subId)) {
      throw new AdminError("One of the variants does not belong to this product.", 400, "variants");
    }
  }
  const removedIds = existing.variants.filter((v) => !submittedIds.has(v.id)).map((v) => v.id);

  return prisma.$transaction(async (tx) => {
    // Detach cart items pointing at variants that are being removed.
    if (removedIds.length > 0) {
      await tx.cartItem.deleteMany({ where: { variantId: { in: removedIds } } });
      await tx.productVariant.deleteMany({ where: { id: { in: removedIds }, productId: id } });
    }

    await tx.product.update({
      where: { id },
      data: {
        name: input.name,
        slug: input.slug,
        sku: input.sku,
        categoryId: input.categoryId,
        shortDescription: input.shortDescription,
        description: input.description,
        ...productPriceData(input),
        status: input.status,
        isFeatured: input.isFeatured,
        isBestSeller: input.isBestSeller,
        isNew: input.isNew,
        specs: specsJson(input.specs),
        shippingInfo: input.shippingInfo,
        careInfo: input.careInfo
      }
    });

    await tx.productImage.deleteMany({ where: { productId: id } });
    await tx.productImage.createMany({
      data: input.images.map((img, i) => ({ productId: id, url: img.url, alt: img.alt, sortOrder: i }))
    });

    for (const v of variants) {
      if (v.id) {
        await tx.productVariant.update({
          where: { id: v.id },
          data: {
            label: v.label,
            sku: v.sku,
            option1: v.option1,
            option2: v.option2,
            priceDeltaPaisa: toPaisa(v.priceDeltaRupees),
            costPaisa: variantCostPaisa(v),
            isDefault: v.isDefault
          }
        });
        // Omitted fields are untouched in the editor. A description or price
        // edit should never restore inventory from an older form snapshot.
        if (v.stock !== undefined || v.lowStockThreshold !== undefined) {
          const stock = { quantity: v.stock, lowStockThreshold: v.lowStockThreshold };
          await tx.inventory.upsert({
            where: { variantId: v.id },
            update: stock,
            create: { variantId: v.id, ...stock }
          });
        }
      } else {
        await tx.productVariant.create({
          data: {
            productId: id,
            label: v.label,
            sku: v.sku,
            option1: v.option1,
            option2: v.option2,
            priceDeltaPaisa: toPaisa(v.priceDeltaRupees),
            costPaisa: variantCostPaisa(v),
            isDefault: v.isDefault,
            inventory: { create: { quantity: v.stock, lowStockThreshold: v.lowStockThreshold } }
          }
        });
      }
    }

    return tx.product.findUnique({ where: { id }, include: { variants: true } });
  });
}

export async function deleteProduct(id: string) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new AdminError("Product not found.", 404);
  await prisma.$transaction(async (tx) => {
    // Remove from active carts; historical order items keep their snapshot (productId set null).
    await tx.cartItem.deleteMany({ where: { productId: id } });
    await tx.product.delete({ where: { id } });
  });
  return { ok: true };
}

export function prismaErrorToAdminError(err: unknown): AdminError | null {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const target = Array.isArray(err.meta?.target) ? String(err.meta.target.join(", ")) : "field";
      return new AdminError(`That ${target} is already in use. Choose a unique value.`, 409);
    }
    if (err.code === "P2025") return new AdminError("Record not found.", 404);
  }
  return null;
}
