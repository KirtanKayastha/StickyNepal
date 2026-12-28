"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Boxes,
  Check,
  ExternalLink,
  Loader2,
  PackagePlus,
  Pencil,
  Search,
  Trash2,
  X
} from "lucide-react";
import { clsx } from "clsx";
import { ArtImage } from "@/components/art-image";
import { formatNPR } from "@/lib/money";
import { InventoryModal, type InventoryItem, type StockUpdate } from "./inventory-manager";
import styles from "./products-table.module.css";

export type AdminProductRow = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  categoryName: string;
  categorySlug: string;
  image: string;
  minPricePaisa: number | null;
  maxPricePaisa: number | null;
  priceTba: boolean;
  /** Product-level cost price (CP) per piece, admin-only. null = not set / TBA. */
  costPaisa: number | null;
  /** Per-variant CP overrides (null = inherits the product CP). */
  variantCostsPaisa: (number | null)[];
  status: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  stockTotal: number;
  variantsCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  href: string;
  inventory: InventoryItem[];
};

export function ProductsTable({ initialRows, categories }: { initialRows: AdminProductRow[]; categories: { id: string; name: string; slug: string }[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<AdminProductRow | null>(null);
  const [stockTargetId, setStockTargetId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => setRows(initialRows), [initialRows]);

  const stockTarget = rows.find((row) => row.id === stockTargetId);

  function handleStockChanged(stock: StockUpdate) {
    setRows((previous) => previous.map((row) => {
      if (!row.inventory.some((item) => item.variantId === stock.variantId)) return row;
      const inventory = row.inventory.map((item) => item.variantId === stock.variantId ? { ...item, ...stock } : item);
      return {
        ...row,
        inventory,
        stockTotal: inventory.reduce((sum, item) => sum + item.quantity, 0),
        lowStockCount: inventory.filter((item) => item.quantity <= item.lowStockThreshold).length,
        outOfStockCount: inventory.filter((item) => item.quantity === 0).length
      };
    }));
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (category !== "all" && r.categorySlug !== category) return false;
      if (status !== "all" && r.status !== status) return false;
      if (q && ![r.name, r.sku, r.categoryName, r.slug].join(" ").toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, query, category, status]);

  const lowCount = rows.filter((r) => r.lowStockCount > 0).length;

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/products/${deleteTarget.id}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not delete product.");
        setDeleting(false);
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setFlash(`Deleted “${deleteTarget.name}”.`);
      setDeleteTarget(null);
      setDeleting(false);
      router.refresh();
    } catch {
      setError("Network error. Could not delete product.");
      setDeleting(false);
    }
  }

  return (
    <div>
      {/* header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-acid">Catalogue / {rows.length} products</p>
          <h1 className="mt-2 font-display text-[clamp(2.8rem,5.5vw,5rem)] uppercase leading-[0.86] text-bone">
            Products<span className="text-acid">.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ash">
            Select Stock to adjust individual options. Prices are in NPR.
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-acid shrink-0 !py-3.5 !text-[14px]">
          <PackagePlus className="h-4 w-4" /> Add product
        </Link>
      </div>

      {flash && (
        <div className="mt-6 flex items-center justify-between gap-3 border border-acid/40 bg-acid/[0.07] px-4 py-3 text-sm text-bone">
          <span className="flex items-center gap-2">
            <Check className="h-4 w-4 text-acid" /> {flash}
          </span>
          <button type="button" onClick={() => setFlash(null)} aria-label="Dismiss message" className="text-ash hover:text-bone">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {error && !deleteTarget && (
        <div className="mt-6 border border-[#ff8f7a]/50 bg-[#ff8f7a]/10 px-4 py-3 text-sm text-bone" role="alert">
          {error}
        </div>
      )}

      {/* filters */}
      <div className="mt-6 flex flex-col gap-3 border border-line bg-coal p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="admin-product-search" className="sr-only">
            Search products
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
          <input
            id="admin-product-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, SKU or slug…"
            className="field !py-2.5 !pl-9 !text-[13px]"
          />
        </div>
        <label htmlFor="admin-product-cat" className="sr-only">
          Filter by category
        </label>
        <select
          id="admin-product-cat"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="field !w-auto !py-2.5 !text-[13px]"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <label htmlFor="admin-product-status" className="sr-only">
          Filter by status
        </label>
        <select
          id="admin-product-status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="field !w-auto !py-2.5 !text-[13px]"
        >
          <option value="all">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="DRAFT">Draft</option>
          <option value="ARCHIVED">Archived</option>
        </select>
        {lowCount > 0 && (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.12em] text-[#ffb37a]">
            <AlertTriangle className="h-3.5 w-3.5" /> {lowCount} low stock
          </span>
        )}
      </div>

      {/* table */}
      <div className={`mt-4 overflow-x-auto border border-line bg-coal ${styles.wrapper}`}>
        <table className={`w-full border-collapse text-left ${styles.table}`}>
          <thead>
            <tr className="border-b border-line bg-[#0D0D0D]">
              {["Product", "Category", "Price (SP / CP, NPR)", "Inventory", "Flags", "Status", ""].map((h) => (
                <th key={h} className="px-4 py-3 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-ash first:pl-5">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const tba = r.priceTba || r.minPricePaisa == null;
              const price = tba
                ? "TBA"
                : r.minPricePaisa !== r.maxPricePaisa
                  ? `From ${formatNPR(r.minPricePaisa as number)}`
                  : formatNPR(r.minPricePaisa as number);
              // Cost price (CP): show the product CP, or "From …" when variants override it.
              const allCosts = r.variantCostsPaisa.map((c) => c ?? r.costPaisa).filter((c): c is number => c != null);
              const minCost = allCosts.length ? Math.min(...allCosts) : null;
              const maxCost = allCosts.length ? Math.max(...allCosts) : null;
              const costLabel =
                minCost == null
                  ? "CP not set"
                  : minCost !== maxCost
                    ? `CP from ${formatNPR(minCost)}`
                    : `CP ${formatNPR(minCost)}`;
              return (
                <tr key={r.id} className="border-b border-line/60 transition-colors last:border-b-0 hover:bg-ink/50">
                  <td className="px-4 py-3.5 pl-5">
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-12 shrink-0 overflow-hidden border border-line bg-ink">
                        {r.image ? <ArtImage src={r.image} alt={r.name} fill sizes="48px" className="object-cover" /> : null}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/products/${r.id}`}
                          className="block truncate font-condensed text-[18px] font-bold uppercase leading-tight tracking-[0.04em] text-bone hover:text-acid"
                        >
                          {r.name}
                        </Link>
                        <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-ash">
                          {r.sku} · {r.variantsCount} option{r.variantsCount === 1 ? "" : "s"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-condensed text-[15px] font-semibold uppercase tracking-[0.06em] text-bone/80">
                    {r.categoryName}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className={clsx("font-mono text-[11px] font-bold", tba ? "text-lilac" : "text-bone")}>
                      {tba ? "Price TBA" : price}
                    </p>
                    <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-ash" data-admin-cost="true">
                      {costLabel}
                    </p>
                    {tba && (
                      <span className="mt-1 inline-flex border border-lilac/40 bg-lilac/10 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.1em] text-lilac">
                        Not on sale
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    {r.stockTotal === 0 ? (
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#ff8f7a]">Out of stock</span>
                    ) : (
                      <>
                        <p className="font-mono text-[11px] text-bone">{r.stockTotal} units</p>
                        {r.lowStockCount > 0 && (
                          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-[#ffb37a]">
                            {r.lowStockCount} variant{r.lowStockCount === 1 ? "" : "s"} low
                          </p>
                        )}
                      </>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex max-w-[170px] flex-wrap gap-1">
                      {r.isFeatured && <span className="border border-acid/40 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-acid">Featured</span>}
                      {r.isBestSeller && <span className="border border-bone/30 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-bone/80">Best seller</span>}
                      {r.isNew && <span className="border border-lilac/40 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-lilac">New</span>}
                      {!r.isFeatured && !r.isBestSeller && !r.isNew && <span className="font-mono text-[9px] text-ash/50">—</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={clsx(
                        "inline-flex border px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.12em]",
                        r.status === "ACTIVE"
                          ? "border-acid/40 bg-acid/10 text-acid"
                          : r.status === "DRAFT"
                            ? "border-lilac/40 bg-lilac/10 text-lilac"
                            : "border-line text-ash"
                      )}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 pr-5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setStockTargetId(r.id)}
                        aria-label={`Add or remove stock for ${r.name}`}
                        title="Quick stock manager — add / remove stock"
                        className="flex h-9 items-center justify-center gap-1.5 border border-acid/40 bg-acid/[0.06] px-2 text-xs font-semibold text-acid transition-colors hover:bg-acid hover:text-ink"
                      >
                        <Boxes className="h-3.5 w-3.5" /> Stock
                      </button>
                      <Link
                        href={r.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${r.name} in storefront`}
                        title="View in storefront"
                        className="flex h-8 w-8 items-center justify-center border border-line text-bone/70 transition-colors hover:border-acid hover:text-acid"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/admin/products/${r.id}`}
                        aria-label={`Edit ${r.name}`}
                        title="Edit product"
                        className="flex h-8 w-8 items-center justify-center border border-line text-bone/70 transition-colors hover:border-acid hover:text-acid"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setDeleteTarget(r);
                        }}
                        aria-label={`Delete ${r.name}`}
                        title="Delete product"
                        className="flex h-8 w-8 items-center justify-center border border-line text-ash transition-colors hover:border-[#ff8f7a]/60 hover:text-[#ff8f7a]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="px-5 py-14 text-center">
            <p className="font-condensed text-[21px] font-bold uppercase tracking-[0.06em] text-bone">No products found</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-ash">
              Try clearing the search or filters. Or create a new product to get things rolling.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  setStatus("all");
                }}
                className="btn-outline !py-3 !text-[13px]"
              >
                Clear filters
              </button>
              <Link href="/admin/products/new" className="btn-acid !py-3 !text-[13px]">
                Add product
              </Link>
            </div>
          </div>
        )}
      </div>

      <InventoryModal
        open={Boolean(stockTarget)}
        productName={stockTarget?.name ?? ""}
        items={stockTarget?.inventory ?? []}
        onClose={() => setStockTargetId(null)}
        onChanged={handleStockChanged}
      />

      {/* delete dialog */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-[160] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <motion.button
              type="button"
              aria-label="Cancel delete"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !deleting && setDeleteTarget(null)}
              className="absolute inset-0 h-full w-full bg-black/80 backdrop-blur-sm"
              tabIndex={-1}
            />
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              className="relative w-full max-w-md border border-line bg-[#111] p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center border border-[#ff8f7a]/50 bg-[#ff8f7a]/10 text-[#ff8f7a]">
                  <Trash2 className="h-4 w-4" />
                </span>
                <button
                  type="button"
                  onClick={() => !deleting && setDeleteTarget(null)}
                  aria-label="Close dialog"
                  className="p-1 text-ash hover:text-bone"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <h2 id="delete-title" className="mt-4 font-display text-[30px] uppercase leading-[0.92] text-bone">
                Delete “{deleteTarget.name}”?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ash">
                This permanently removes the product, its images, variants and inventory, and takes it out of active
                carts. Existing orders keep their item snapshots. This can&apos;t be undone.
              </p>
              {error && (
                <p className="mt-3 border border-[#ff8f7a]/50 bg-[#ff8f7a]/10 px-3 py-2 text-[13px] text-bone" role="alert">
                  {error}
                </p>
              )}
              <div className="mt-6 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  className="btn-outline !py-3 !text-[13px]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  disabled={deleting}
                  className="inline-flex items-center justify-center gap-2 bg-[#ff8f7a] px-5 py-3 font-condensed text-[13px] font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-bone disabled:opacity-50"
                >
                  {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  {deleting ? "Deleting…" : "Delete product"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
