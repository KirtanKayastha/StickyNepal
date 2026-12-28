import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { productInclude, toProductDTO } from "@/lib/products";
import { ProductsTable, type AdminProductRow } from "@/components/admin/products-table";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Products — Admin" };

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ include: productInclude, orderBy: { createdAt: "desc" } }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } })
  ]);

  const rows: AdminProductRow[] = products.map((raw) => {
    const p = toProductDTO(raw, { includeCost: true });
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      categoryName: p.category.name,
      categorySlug: p.category.slug,
      image: p.images[0]?.url ?? "",
      minPricePaisa: p.minPricePaisa,
      maxPricePaisa: p.maxPricePaisa,
      priceTba: p.priceTba,
      costPaisa: p.costPaisa,
      variantCostsPaisa: p.variants.map((v) => v.costPaisa),
      status: p.status,
      isFeatured: p.isFeatured,
      isBestSeller: p.isBestSeller,
      isNew: p.isNew,
      stockTotal: p.stockTotal,
      variantsCount: p.variants.length,
      lowStockCount: p.variants.filter((v) => v.lowStock || (v.stock ?? 0) === 0).length,
      outOfStockCount: p.variants.filter((v) => (v.stock ?? 0) === 0).length,
      href: `/product/${p.slug}`,
      inventory: p.variants.map((v) => ({
        variantId: v.id,
        productId: p.id,
        productName: p.name,
        productImage: p.images[0]?.url ?? "",
        categoryName: p.category.name,
        variantLabel: v.label,
        variantSku: v.sku,
        quantity: v.stock ?? 0,
        lowStockThreshold: v.lowStockThreshold ?? 5
      }))
    };
  });

  return (
    <ProductsTable
      initialRows={rows}
      categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }))}
    />
  );
}
