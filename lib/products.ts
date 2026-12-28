import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import type { CategoryDTO, ProductDTO, SearchProductDTO } from "./types";

export const productInclude = {
  category: true,
  images: { orderBy: { sortOrder: "asc" } },
  variants: { include: { inventory: true } }
} satisfies Prisma.ProductInclude;

export type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export function parseSpecs(raw: string | null | undefined): Record<string, string> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return Object.fromEntries(Object.entries(parsed).map(([k, v]) => [k, String(v)]));
    }
  } catch {
    /* ignore malformed legacy values */
  }
  return {};
}

/**
 * Selling price for a product/option pair. `null` = TBA.
 * A variant price delta is only meaningful once a base selling price exists â€” so a TBA
 * product stays TBA for every option until the owner announces a base price.
 */
export function sellingPricePaisa(
  product: { pricePaisa: number | null },
  variant?: { priceDeltaPaisa: number } | null
): number | null {
  if (product.pricePaisa == null) return null;
  return Math.max(0, product.pricePaisa + (variant?.priceDeltaPaisa ?? 0));
}

/** Cost price (CP) per piece for an option: variant CP if set, else the product CP; null = not set. */
export function costPricePaisa(
  product: { costPaisa: number | null },
  variant?: { costPaisa: number | null } | null
): number | null {
  if (variant?.costPaisa != null) return variant.costPaisa;
  return product.costPaisa;
}

/**
 * Map a database product to its DTO.
 * Cost price (CP) is admin-only: pass `{ includeCost: true }` from authenticated admin
 * code only. Storefront pages, public APIs and client props always get `costPaisa: null`.
 */
export function toProductDTO(p: ProductWithRelations, opts?: { includeCost?: boolean }): ProductDTO {
  const includeCost = opts?.includeCost === true;
  const priceTba = p.pricePaisa == null;
  const variants = p.variants.map((v) => {
    const stock = v.inventory?.quantity ?? 0;
    const lowStockThreshold = v.inventory?.lowStockThreshold ?? 5;
    return {
      id: v.id,
      label: v.label,
      sku: v.sku,
      option1: v.option1,
      option2: v.option2,
      priceDeltaPaisa: v.priceDeltaPaisa,
      pricePaisa: sellingPricePaisa({ pricePaisa: p.pricePaisa }, v),
      costPaisa: includeCost ? costPricePaisa({ costPaisa: p.costPaisa }, v) : null,
      isDefault: v.isDefault,
      stock,
      lowStockThreshold,
      inStock: stock > 0,
      lowStock: stock > 0 && stock <= lowStockThreshold
    };
  });

  // Price range is computed only over options that actually have a price.
  const priced = variants.filter((v): v is (typeof v) & { pricePaisa: number } => v.pricePaisa != null);
  const pricedInStock = priced.filter((v) => v.inStock);
  const pricePool = pricedInStock.length ? pricedInStock : priced;
  const minPricePaisa = priceTba
    ? null
    : pricePool.length
      ? Math.min(...pricePool.map((v) => v.pricePaisa))
      : (p.pricePaisa as number);
  const maxPricePaisa = priceTba
    ? null
    : pricePool.length
      ? Math.max(...pricePool.map((v) => v.pricePaisa))
      : (p.pricePaisa as number);

  const stockTotal = variants.reduce((sum, v) => sum + v.stock, 0);

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    categoryId: p.categoryId,
    category: {
      id: p.category.id,
      name: p.category.name,
      slug: p.category.slug,
      kicker: p.category.kicker,
      description: p.category.description,
      accent: p.category.accent,
      sortOrder: p.category.sortOrder
    },
    shortDescription: p.shortDescription,
    description: p.description,
    pricePaisa: p.pricePaisa,
    costPaisa: includeCost ? p.costPaisa : null,
    compareAtPricePaisa: priceTba ? null : p.compareAtPricePaisa,
    minPricePaisa,
    maxPricePaisa,
    priceTba,
    status: p.status,
    isFeatured: p.isFeatured,
    isBestSeller: p.isBestSeller,
    isNew: p.isNew,
    specs: parseSpecs(p.specs),
    shippingInfo: p.shippingInfo,
    careInfo: p.careInfo,
    images: p.images.map((i) => ({ id: i.id, url: i.url, alt: i.alt })),
    variants,
    stockTotal,
    inStock: variants.some((v) => v.inStock),
    createdAt: p.createdAt.toISOString()
  };
}

export function toCategoryDTO(c: {
  id: string;
  name: string;
  slug: string;
  kicker: string | null;
  description: string | null;
  accent: string;
  sortOrder: number;
  _count?: { products: number };
}): CategoryDTO {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    kicker: c.kicker,
    description: c.description,
    accent: c.accent,
    sortOrder: c.sortOrder,
    productCount: c._count?.products
  };
}

export async function getAllActiveProducts(): Promise<ProductDTO[]> {
  const products = await prisma.product.findMany({
    where: { status: "ACTIVE" },
    include: productInclude,
    orderBy: { createdAt: "desc" }
  });
  return products.map((p) => toProductDTO(p));
}

export async function getFeaturedProducts(): Promise<ProductDTO[]> {
  const products = await prisma.product.findMany({
    where: { status: "ACTIVE", isFeatured: true },
    include: productInclude,
    orderBy: { createdAt: "desc" }
  });
  return products.map((p) => toProductDTO(p));
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  const product = await prisma.product.findFirst({
    where: { slug, status: "ACTIVE" },
    include: productInclude
  });
  return product ? toProductDTO(product) : null;
}

export async function getProductById(id: string): Promise<ProductDTO | null> {
  const product = await prisma.product.findUnique({
    where: { id },
    include: productInclude
  });
  return product ? toProductDTO(product) : null;
}

export async function getRelatedProducts(product: ProductDTO, limit = 4): Promise<ProductDTO[]> {
  const products = await prisma.product.findMany({
    where: { status: "ACTIVE", categoryId: product.categoryId, id: { not: product.id } },
    include: productInclude,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: limit
  });
  let related = products.map((p) => toProductDTO(p));
  if (related.length < limit) {
    const extra = await prisma.product.findMany({
      where: { status: "ACTIVE", id: { notIn: [product.id, ...related.map((r) => r.id)] } },
      include: productInclude,
      orderBy: [{ isBestSeller: "desc" }, { createdAt: "desc" }],
      take: limit - related.length
    });
    related = [...related, ...extra.map((p) => toProductDTO(p))];
  }
  return related;
}

export async function getCategories(): Promise<CategoryDTO[]> {
  const cats = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: { where: { status: "ACTIVE" } } } } }
  });
  return cats.map((c) =>
    toCategoryDTO({
      ...c,
      _count: { products: c._count.products }
    })
  );
}

export function toSearchDTO(p: ProductDTO): SearchProductDTO {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    pricePaisa: p.minPricePaisa,
    priceTba: p.priceTba,
    categoryName: p.category.name,
    categorySlug: p.category.slug,
    image: p.images[0]?.url ?? "",
    isNew: p.isNew,
    isBestSeller: p.isBestSeller,
    inStock: p.inStock
  };
}

// The home grid leads with the flagship line: all six unofficial fan-made band stickers,
// then drops into the wider catalogue (laptop wrap, Third Eye sticker, merch, murals).
export const HOME_FEATURED_ORDER = [
  "pink-floyd-prism-sticker",
  "pink-floyd-psychedelic-sticker",
  "pink-floyd-wall-sticker",
  "pink-floyd-dark-collage-sticker",
  "pink-floyd-zine-sticker",
  "pink-floyd-street-sticker",
  "third-eye-laptop-wrap",
  "third-eye"
];

export function orderFeaturedForHome(products: ProductDTO[]): ProductDTO[] {
  const map = new Map(products.map((p) => [p.slug, p]));
  const ordered = HOME_FEATURED_ORDER.map((slug) => map.get(slug)).filter(
    (p): p is ProductDTO => Boolean(p)
  );
  const rest = products.filter((p) => !HOME_FEATURED_ORDER.includes(p.slug));
  return [...ordered, ...rest].slice(0, 8);
}
