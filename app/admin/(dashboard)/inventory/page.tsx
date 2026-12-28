import type { Metadata } from "next";
import { AlertTriangle, Boxes, PackageCheck } from "lucide-react";
import { prisma } from "@/lib/db";
import { InventoryManager, type InventoryItem } from "@/components/admin/inventory-manager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Inventory — Admin" };

export default async function AdminInventoryPage() {
  const inventories = await prisma.inventory.findMany({
    include: {
      variant: {
        include: {
          product: {
            include: {
              category: true,
              images: { orderBy: { sortOrder: "asc" }, take: 1 }
            }
          }
        }
      }
    },
    orderBy: { quantity: "asc" }
  });

  const items: InventoryItem[] = inventories
    .filter((i) => i.variant.product.status !== "ARCHIVED")
    .map((i) => ({
      variantId: i.variantId,
      productId: i.variant.productId,
      productName: i.variant.product.name,
      productImage: i.variant.product.images[0]?.url ?? "",
      categoryName: i.variant.product.category.name,
      variantLabel: i.variant.label,
      variantSku: i.variant.sku,
      quantity: i.quantity,
      lowStockThreshold: i.lowStockThreshold
    }))
    .sort((a, b) => {
      const aLow = a.quantity <= a.lowStockThreshold ? 0 : 1;
      const bLow = b.quantity <= b.lowStockThreshold ? 0 : 1;
      return aLow - bLow || a.quantity - b.quantity || a.productName.localeCompare(b.productName);
    });

  const lowCount = items.filter((i) => i.quantity > 0 && i.quantity <= i.lowStockThreshold).length;
  const outCount = items.filter((i) => i.quantity <= 0).length;
  const units = items.reduce((sum, i) => sum + i.quantity, 0);

  const stats = [
    {
      label: "Total units in stock",
      value: units.toLocaleString("en-IN"),
      note: `${items.length} physical variants tracked`,
      icon: Boxes,
      accent: "text-bone"
    },
    {
      label: "Low stock",
      value: lowCount.toLocaleString("en-IN"),
      note: "At or below alert threshold",
      icon: AlertTriangle,
      accent: lowCount > 0 ? "text-[#ffb37a]" : "text-acid"
    },
    {
      label: "Out of stock",
      value: outCount.toLocaleString("en-IN"),
      note: outCount > 0 ? "Restock or hide from store" : "Nothing is sold out",
      icon: PackageCheck,
      accent: outCount > 0 ? "text-[#ff8f7a]" : "text-acid"
    }
  ];

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-acid">Inventory / Stock control</p>
          <h1 className="mt-2 font-display text-[clamp(2.8rem,5.5vw,5rem)] uppercase leading-[0.86] text-bone">
            Inventory<span className="text-acid">.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ash">
            Add stock, remove stock, set exact counts and tune low-stock alerts per variant. Every change saves
            immediately and updates the storefront availability in real time.
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="border border-line bg-coal p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">{s.label}</p>
              <s.icon className={`h-4 w-4 ${s.accent}`} />
            </div>
            <p className={`mt-3 font-display text-[clamp(2rem,3vw,2.6rem)] leading-none ${s.accent}`}>{s.value}</p>
            <p className="mt-2.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ash/75">{s.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
            Variant stock manager
          </p>
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ash/60">
            − / + for single units · enter an amount for Add / Remove / Set exact
          </p>
        </div>
        <InventoryManager initialItems={items} showFilters />
      </div>
    </div>
  );
}
