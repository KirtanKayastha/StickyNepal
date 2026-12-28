"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Boxes,
  Check,
  Loader2,
  Minus,
  Plus,
  Save,
  Search,
  X
} from "lucide-react";
import { clsx } from "clsx";
import { ArtImage } from "@/components/art-image";

export type InventoryItem = {
  variantId: string;
  productId: string;
  productName: string;
  productImage: string;
  categoryName: string;
  variantLabel: string;
  variantSku: string;
  quantity: number;
  lowStockThreshold: number;
};

type Action = "adjust" | "set" | "threshold";

function stockState(qty: number, threshold: number) {
  if (qty <= 0) return { label: "Out of stock", cls: "border-[#ff8f7a]/50 bg-[#ff8f7a]/10 text-[#ff8f7a]" };
  if (qty <= threshold) return { label: "Low stock", cls: "border-[#ffb37a]/50 bg-[#ffb37a]/10 text-[#ffb37a]" };
  return { label: "In stock", cls: "border-acid/40 bg-acid/10 text-acid" };
}

function InventoryRow({
  item,
  onChanged
}: {
  item: InventoryItem;
  onChanged: (variantId: string, quantity: number, threshold: number) => void;
}) {
  const [qty, setQty] = useState(item.quantity);
  const [threshold, setThreshold] = useState(item.lowStockThreshold);
  const [amount, setAmount] = useState("1");
  const [busy, setBusy] = useState<Action | "quick" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    setQty(item.quantity);
    setThreshold(item.lowStockThreshold);
  }, [item.quantity, item.lowStockThreshold]);

  async function update(action: Action, quantity: number, nextThreshold?: number, label?: string) {
    if (busy) return;
    setBusy(action === "adjust" && Math.abs(quantity) === 1 ? "quick" : action);
    setError(null);
    setSaved(null);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId: item.variantId,
          action,
          quantity,
          lowStockThreshold: nextThreshold
        })
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        stock?: { quantity: number; lowStockThreshold: number };
      };
      if (!res.ok || !data.ok || !data.stock) {
        setError(data.error || "Could not update stock.");
        return;
      }
      setQty(data.stock.quantity);
      setThreshold(data.stock.lowStockThreshold);
      setSaved(label || "Stock updated");
      onChanged(item.variantId, data.stock.quantity, data.stock.lowStockThreshold);
    } catch {
      setError("Network error. Stock was not updated.");
    } finally {
      setBusy(null);
    }
  }

  function parsedAmount() {
    const n = Number(amount);
    if (!Number.isFinite(n) || !Number.isInteger(n) || n < 0) return null;
    return n;
  }

  const state = stockState(qty, threshold);

  return (
    <div data-variant-id={item.variantId} className="border border-line bg-ink/50 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-14 w-12 shrink-0 overflow-hidden border border-line bg-coal">
            {item.productImage ? (
              <ArtImage src={item.productImage} alt={item.productName} fill sizes="48px" className="object-cover" />
            ) : null}
          </div>
          <div className="min-w-0">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ash">{item.categoryName}</p>
            <Link
              href={`/admin/products/${item.productId}`}
              className="mt-0.5 block truncate font-condensed text-[18px] font-bold uppercase leading-tight tracking-[0.04em] text-bone hover:text-acid"
            >
              {item.productName}
            </Link>
            <p className="mt-1 truncate font-mono text-[10px] text-ash">
              {item.variantLabel} · {item.variantSku}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.12em] ${state.cls}`}>
            {qty <= threshold && <AlertTriangle className="h-3 w-3" />}
            {state.label}
          </span>
          <div className="flex items-stretch border border-line">
            <button
              type="button"
              onClick={() => update("adjust", -1, undefined, "Removed 1")}
              disabled={Boolean(busy) || qty <= 0}
              aria-label={`Remove 1 from ${item.productName} ${item.variantLabel}`}
              className="flex h-11 w-11 items-center justify-center text-bone transition-colors hover:bg-[#ff8f7a] hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-bone"
            >
              {busy === "quick" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Minus className="h-4 w-4" />}
            </button>
            <span className="flex min-w-[64px] items-center justify-center border-x border-line px-3 font-mono text-[18px] font-bold text-bone">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => update("adjust", 1, undefined, "Added 1")}
              disabled={Boolean(busy)}
              aria-label={`Add 1 to ${item.productName} ${item.variantLabel}`}
              className="flex h-11 w-11 items-center justify-center text-bone transition-colors hover:bg-acid hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
            >
              {busy === "quick" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Bulk controls */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3.5">
        <label htmlFor={`amt-${item.variantId}`} className="sr-only">
          Quantity amount
        </label>
        <input
          id={`amt-${item.variantId}`}
          type="number"
          min={0}
          step={1}
          inputMode="numeric"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="field !w-[74px] !px-2.5 !py-2 text-center font-mono !text-[12px]"
        />
        <button
          type="button"
          disabled={Boolean(busy) || parsedAmount() === null}
          onClick={() => {
            const n = parsedAmount();
            if (n !== null) update("adjust", n, undefined, `Added ${n}`);
          }}
          className="inline-flex h-9 items-center gap-1.5 border border-acid/50 bg-acid/10 px-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-acid transition-colors hover:bg-acid hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy === "adjust" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add
        </button>
        <button
          type="button"
          disabled={Boolean(busy) || parsedAmount() === null || parsedAmount() === 0}
          onClick={() => {
            const n = parsedAmount();
            if (n !== null) update("adjust", -Math.abs(n), undefined, `Removed ${n}`);
          }}
          className="inline-flex h-9 items-center gap-1.5 border border-line px-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-bone/80 transition-colors hover:border-[#ff8f7a]/60 hover:text-[#ff8f7a] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" /> Remove
        </button>
        <button
          type="button"
          disabled={Boolean(busy) || parsedAmount() === null}
          onClick={() => {
            const n = parsedAmount();
            if (n !== null) update("set", n, undefined, `Stock set to ${n}`);
          }}
          className="inline-flex h-9 items-center gap-1.5 border border-line px-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-bone/80 transition-colors hover:border-acid hover:text-acid disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy === "set" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Set exact
        </button>

        <span className="ml-auto inline-flex items-center gap-1.5">
          <label htmlFor={`thr-${item.variantId}`} className="font-mono text-[9px] uppercase tracking-[0.12em] text-ash">
            Alert at
          </label>
          <input
            id={`thr-${item.variantId}`}
            type="number"
            min={0}
            step={1}
            value={threshold}
            onChange={(e) => setThreshold(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
            className="field !w-[62px] !px-2 !py-2 text-center font-mono !text-[11px]"
          />
          <button
            type="button"
            disabled={Boolean(busy) || threshold === item.lowStockThreshold}
            onClick={() => update("threshold", qty, threshold, "Alert threshold updated")}
            aria-label={`Save low-stock threshold for ${item.productName} ${item.variantLabel}`}
            title="Save low-stock threshold"
            className="flex h-9 w-9 items-center justify-center border border-line text-bone/80 transition-colors hover:border-acid hover:text-acid disabled:cursor-not-allowed disabled:opacity-30"
          >
            {busy === "threshold" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          </button>
        </span>
      </div>

      {(saved || error) && (
        <p
          className={clsx(
            "mt-2.5 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em]",
            error ? "text-[#ff8f7a]" : "text-acid"
          )}
          role={error ? "alert" : "status"}
        >
          {error ? <AlertTriangle className="h-3 w-3" /> : <Check className="h-3 w-3" />}
          {error || saved}
        </p>
      )}
    </div>
  );
}

export function InventoryManager({
  initialItems,
  showFilters = false
}: {
  initialItems: InventoryItem[];
  showFilters?: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "attention" | "healthy">("all");

  useEffect(() => setItems(initialItems), [initialItems]);

  function handleChanged(variantId: string, quantity: number, threshold: number) {
    setItems((prev) =>
      prev.map((it) =>
        it.variantId === variantId ? { ...it, quantity, lowStockThreshold: threshold } : it
      )
    );
    router.refresh();
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      const low = it.quantity <= it.lowStockThreshold;
      if (filter === "attention" && !low) return false;
      if (filter === "healthy" && low) return false;
      if (
        q &&
        ![it.productName, it.variantLabel, it.variantSku, it.categoryName].join(" ").toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [items, query, filter]);

  const attentionCount = items.filter((it) => it.quantity <= it.lowStockThreshold).length;
  const outCount = items.filter((it) => it.quantity <= 0).length;

  return (
    <div>
      {showFilters && (
        <div className="mb-4 flex flex-col gap-3 border border-line bg-coal p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor="inventory-search" className="sr-only">
              Search inventory
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
            <input
              id="inventory-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search product, variant or SKU…"
              className="field !py-2.5 !pl-9 !text-[13px]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { value: "all", label: `All (${items.length})` },
              { value: "attention", label: `Needs attention (${attentionCount})` },
              { value: "healthy", label: "Healthy" }
            ].map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value as typeof filter)}
                className={clsx(
                  "border px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-[0.12em] transition-colors",
                  filter === f.value
                    ? "border-acid bg-acid text-ink"
                    : "border-line text-bone/75 hover:border-bone/50 hover:text-bone"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="border border-line bg-coal px-5 py-10 text-center">
          <Boxes className="mx-auto h-7 w-7 text-ash/50" />
          <p className="mt-3 font-condensed text-[19px] font-bold uppercase tracking-[0.05em] text-bone">
            No stock items match
          </p>
          <p className="mt-1.5 text-sm text-ash">
            {items.length === 0
              ? "This product has no stock variants yet. Add or edit a variant on the product to start tracking stock."
              : "Try clearing the search or switching the filter."}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((it) => (
            <InventoryRow key={it.variantId} item={it} onChanged={handleChanged} />
          ))}
        </div>
      )}

      {showFilters && outCount > 0 && (
        <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.14em] text-[#ff8f7a]">
          <AlertTriangle className="mr-1.5 inline h-3.5 w-3.5" /> {outCount} variant{outCount === 1 ? "" : "s"} out of
          stock right now
        </p>
      )}
    </div>
  );
}

export function InventoryModal({
  open,
  productName,
  items,
  onClose
}: {
  open: boolean;
  productName: string;
  items: InventoryItem[];
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[155] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="inventory-modal-title">
          <motion.button
            type="button"
            aria-label="Close stock manager"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 h-full w-full cursor-default bg-black/80 backdrop-blur-sm"
            tabIndex={-1}
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[88vh] w-full max-w-2xl flex-col border border-line bg-[#111] shadow-2xl"
          >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-acid">Quick stock manager</p>
                <h2 id="inventory-modal-title" className="mt-1 font-display text-[28px] uppercase leading-none text-bone">
                  {productName}
                </h2>
                <p className="mt-2 text-[12px] leading-relaxed text-ash">
                  Use − / + for single units, or enter an amount to add, remove or set exact stock. Changes save
                  immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close stock manager"
                className="flex h-9 w-9 shrink-0 items-center justify-center border border-line text-bone transition-colors hover:border-acid hover:text-acid"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-y-auto p-4 sm:p-5">
              <InventoryManager initialItems={items} />
            </div>
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line px-5 py-3 sm:px-6">
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ash/70">
                Low-stock alerts trigger at or below each variant&apos;s threshold
              </p>
              <button type="button" onClick={onClose} className="btn-outline !py-2.5 !text-[12px]">
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
