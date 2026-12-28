import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseSpecs, productInclude, toProductDTO } from "@/lib/products";
import { ProductForm, type ProductFormInitial } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Edit product — Admin" };

export default async function AdminEditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [raw, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: productInclude }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } })
  ]);
  if (!raw) notFound();
  const p = toProductDTO(raw, { includeCost: true });
  const specs = parseSpecs(raw.specs);

  const initial: ProductFormInitial = {
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    categoryId: p.categoryId,
    shortDescription: p.shortDescription,
    description: p.description,
    priceRupees: p.pricePaisa != null ? String(p.pricePaisa / 100) : "",
    costRupees: p.costPaisa != null ? String(p.costPaisa / 100) : "",
    priceTba: p.priceTba,
    compareAtPriceRupees: p.compareAtPricePaisa != null ? String(p.compareAtPricePaisa / 100) : "",
    status: (p.status as ProductFormInitial["status"]) || "ACTIVE",
    isFeatured: p.isFeatured,
    isBestSeller: p.isBestSeller,
    isNew: p.isNew,
    specs: Object.entries(specs).length
      ? Object.entries(specs).map(([key, value]) => ({ key, value }))
      : [{ key: "", value: "" }],
    shippingInfo: p.shippingInfo ?? "",
    careInfo: p.careInfo ?? "",
    images: p.images.length
      ? p.images.map((i) => ({ url: i.url, alt: i.alt ?? "" }))
      : [{ url: "", alt: "" }],
    variants: p.variants.map((v) => ({
      id: v.id,
      label: v.label,
      sku: v.sku,
      option1: v.option1 ?? "",
      option2: v.option2 ?? "",
      priceDeltaRupees: String(v.priceDeltaPaisa / 100),
      costRupees: v.costPaisa != null ? String(v.costPaisa / 100) : "",
      stock: String(v.stock ?? 0),
      lowStockThreshold: String(v.lowStockThreshold ?? 5),
      isDefault: v.isDefault
    }))
  };

  return (
    <ProductForm
      initial={initial}
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
    />
  );
}
