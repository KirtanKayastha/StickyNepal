import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { InventoryManager, type InventoryItem } from "@/components/admin/inventory-manager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Inventory — Admin" };

export default async function AdminInventoryPage() {
  const variants = await prisma.productVariant.findMany({
    where: { product: { status: { not: "ARCHIVED" } } },
    include: {
      inventory: true,
      product: {
        include: {
          category: true,
          images: { orderBy: { sortOrder: "asc" }, take: 1 }
        }
      }
    }
  });

  const items: InventoryItem[] = variants
    .map((variant) => ({
      variantId: variant.id,
      productId: variant.productId,
      productName: variant.product.name,
      productImage: variant.product.images[0]?.url ?? "",
      categoryName: variant.product.category.name,
      variantLabel: variant.label,
      variantSku: variant.sku,
      quantity: variant.inventory?.quantity ?? 0,
      lowStockThreshold: variant.inventory?.lowStockThreshold ?? 5
    }))
    .sort((a, b) => {
      const aLow = a.quantity <= a.lowStockThreshold ? 0 : 1;
      const bLow = b.quantity <= b.lowStockThreshold ? 0 : 1;
      return aLow - bLow || a.quantity - b.quantity || a.productName.localeCompare(b.productName);
    });

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-acid">Inventory / Stock control</p>
          <h1 className="mt-2 font-display text-[clamp(2.8rem,5.5vw,5rem)] uppercase leading-[0.86] text-bone">
            Inventory<span className="text-acid">.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ash">
            Add or remove units, set exact counts and adjust low-stock alerts. Saved changes are reflected on the storefront.
          </p>
        </div>
      </div>

      <div className="mt-8">
        <InventoryManager initialItems={items} showFilters />
      </div>
    </div>
  );
}
