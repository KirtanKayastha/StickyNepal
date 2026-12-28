"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Boxes,
  Check,
  Loader2,
  Minus,
  PackageCheck,
  Plus,
  Save,
  Search,
  X
} from "lucide-react";
import { clsx } from "clsx";
import { ArtImage } from "@/components/art-image";
import { useDialogFocus } from "@/components/use-dialog-focus";
import { MAX_LOW_STOCK_THRESHOLD, MAX_STOCK_QUANTITY, parseStockCount } from "@/lib/inventory-limits";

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

export type StockUpdate = Pick<InventoryItem, "variantId" | "quantity" | "lowStockThreshold">;
type StockChange =
  | { action: "adjust" | "set"; quantity: number }
  | { action: "threshold"; lowStockThreshold: number };
type Control = "plus" | "minus" | "add" | "remove" | "set" | "threshold";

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
  onChanged: (stock: StockUpdate) => void;
}) {
  const { quantity: qty, lowStockThreshold: threshold } = item;
  const [thresholdDraft, setThresholdDraft] = useState<string | null>(null);
  const [amount, setAmount] = useState("1");
  const [busy, setBusy] = useState<Control | null>(null);
  const inFlight = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  async function update(control: Control, change: StockChange, label: string) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(control);
    setError(null);
    setSaved(null);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId: item.variantId, ...change })
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        stock?: StockUpdate;
      };
      if (!res.ok || !data.ok || !data.stock) {
        setError(data.error || "Could not update stock.");
        return;
      }
      if (change.action === "threshold") setThresholdDraft(null);
      setSaved(label);
      onChanged(data.stock);
    } catch {
      setError("Connection interrupted. Refresh to check the current count before retrying.");
    } finally {
      inFlight.current = false;
      setBusy(null);
    }
  }

  const count = parseStockCount(amount);
  const alertLevel = thresholdDraft === null ? threshold : parseStockCount(thresholdDraft, MAX_LOW_STOCK_THRESHOLD);
  const canAdd = count !== null && count > 0 && count <= MAX_STOCK_QUANTITY - qty;
  const canRemove = count !== null && count > 0 && count <= qty;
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

        <div className="flex max-w-full flex-wrap items-center justify-between gap-2 max-sm:w-full">
          <span className={`inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.12em] ${state.cls}`}>
            {qty <= threshold && <AlertTriangle className="h-3 w-3" />}
            {state.label}
          </span>
          <div className="flex items-stretch border border-line">
            <button
              type="button"
              onClick={() => update("minus", { action: "adjust", quantity: -1 }, "Removed 1")}
              disabled={Boolean(busy) || qty <= 0}
              aria-label={`Remove 1 from ${item.productName} ${item.variantLabel}`}
              className="flex h-11 w-11 items-center justify-center text-bone transition-colors hover:bg-[#ff8f7a] hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-bone"
            >
              {busy === "minus" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Minus className="h-4 w-4" />}
            </button>
            <output aria-label="Units in stock" className="flex min-w-[52px] items-center justify-center border-x border-line px-1.5 font-mono text-[16px] font-bold text-bone sm:min-w-[64px] sm:px-3 sm:text-[18px]">
              {qty}
            </output>
            <button
              type="button"
              onClick={() => update("plus", { action: "adjust", quantity: 1 }, "Added 1")}
              disabled={Boolean(busy) || qty >= MAX_STOCK_QUANTITY}
              aria-label={`Add 1 to ${item.productName} ${item.variantLabel}`}
              className="flex h-11 w-11 items-center justify-center text-bone transition-colors hover:bg-acid hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
            >
              {busy === "plus" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Bulk controls */}
      <div className="mt-3.5 grid grid-cols-3 items-center gap-1.5 border-t border-line/70 pt-3.5 sm:flex sm:flex-wrap sm:gap-2">
        <label htmlFor={`amt-${item.variantId}`} className="col-span-1 font-mono text-[10px] uppercase tracking-wider text-ash sm:sr-only">
          Quantity amount
        </label>
        <input
          id={`amt-${item.variantId}`}
          type="number"
          min={0}
          max={MAX_STOCK_QUANTITY}
          step={1}
          inputMode="numeric"
          value={amount}
          disabled={Boolean(busy)}
          aria-invalid={amount !== "" && count === null}
          onChange={(e) => setAmount(e.target.value)}
          className="field qty-input col-span-2 h-11 min-w-0 !px-1.5 !py-2 text-center font-mono !text-[16px] sm:h-9 sm:!w-[90px] sm:!text-[13px]"
        />
        <button
          type="button"
          disabled={Boolean(busy) || !canAdd}
          onClick={() => {
            if (canAdd) update("add", { action: "adjust", quantity: count }, `Added ${count}`);
          }}
          className="inline-flex h-11 items-center justify-center gap-1 border border-acid/50 bg-acid/10 px-1 font-mono text-[10px] font-bold uppercase text-acid transition-colors hover:bg-acid hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:px-3"
        >
          {busy === "add" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add
        </button>
        <button
          type="button"
          disabled={Boolean(busy) || !canRemove}
          onClick={() => {
            if (canRemove) update("remove", { action: "adjust", quantity: -count }, `Removed ${count}`);
          }}
          className="inline-flex h-11 items-center justify-center gap-1 border border-line px-1 font-mono text-[10px] font-bold uppercase text-bone/90 transition-colors hover:border-[#ff8f7a]/60 hover:text-[#ff8f7a] disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:px-3"
        >
          {busy === "remove" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Minus className="h-3.5 w-3.5" />} Remove
        </button>
        <button
          type="button"
          disabled={Boolean(busy) || count === null || count === qty}
          onClick={() => {
            if (count !== null) update("set", { action: "set", quantity: count }, `Stock set to ${count}`);
          }}
          className="inline-flex h-11 items-center justify-center gap-1 border border-line px-1 font-mono text-[10px] font-bold uppercase text-bone/90 transition-colors hover:border-acid hover:text-acid disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:px-3"
        >
          {busy === "set" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Set exact
        </button>

        <span className="col-span-3 inline-flex items-center gap-1.5 max-sm:mt-2 sm:ml-auto">
          <label htmlFor={`thr-${item.variantId}`} className="font-mono text-[9px] uppercase tracking-[0.12em] text-ash">
            Alert at
          </label>
          <input
            id={`thr-${item.variantId}`}
            type="number"
            min={0}
            max={MAX_LOW_STOCK_THRESHOLD}
            step={1}
            inputMode="numeric"
            value={thresholdDraft ?? String(threshold)}
            disabled={Boolean(busy)}
            aria-invalid={alertLevel === null}
            onChange={(e) => setThresholdDraft(e.target.value)}
            className="field qty-input h-11 min-w-0 flex-1 !px-1 !py-2 text-center font-mono !text-[16px] sm:h-9 sm:!w-[72px] sm:flex-none sm:!text-[13px]"
          />
          <button
            type="button"
            disabled={Boolean(busy) || alertLevel === null || alertLevel === threshold}
            onClick={() => {
              if (alertLevel !== null) update("threshold", { action: "threshold", lowStockThreshold: alertLevel }, "Alert threshold updated");
            }}
            aria-label={`Save low-stock threshold for ${item.productName} ${item.variantLabel}`}
            title="Save low-stock threshold"
            className="flex h-11 w-11 shrink-0 items-center justify-center border border-line text-bone/80 transition-colors hover:border-acid hover:text-acid disabled:cursor-not-allowed disabled:opacity-30 sm:h-9 sm:w-9"
          >
            {busy === "threshold" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          </button>
        </span>
      </div>

      {amount !== "" && count === null && (
        <p className="field-error">Enter a whole number from 0 to {MAX_STOCK_QUANTITY.toLocaleString("en-IN")}.</p>
      )}
      {alertLevel === null && (
        <p className="field-error">Enter an alert level from 0 to {MAX_LOW_STOCK_THRESHOLD.toLocaleString("en-IN")}.</p>
      )}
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
  showFilters = false,
  onChanged
}: {
  initialItems: InventoryItem[];
  showFilters?: boolean;
  onChanged?: (stock: StockUpdate) => void;
}) {
  const [adjusted, setAdjusted] = useState(initialItems);
  const items = onChanged ? initialItems : adjusted;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "attention" | "healthy">("all");

  useEffect(() => setAdjusted(initialItems), [initialItems]);

  function handleChanged(stock: StockUpdate) {
    if (onChanged) onChanged(stock);
    else setAdjusted((prev) => prev.map((item) => item.variantId === stock.variantId ? { ...item, ...stock } : item));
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
        <>
          <InventorySummary items={items} outCount={outCount} lowCount={attentionCount - outCount} />
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-mono text-[11px] uppercase tracking-wider text-bone">Variant stock manager</h2>
            <p className="font-mono text-[10px] text-ash">− / + for single units. Enter an amount for a larger change.</p>
          </div>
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
        </>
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

function InventorySummary({ items, outCount, lowCount }: { items: InventoryItem[]; outCount: number; lowCount: number }) {
  const stats = [
    { label: "Total units in stock", value: items.reduce((sum, item) => sum + item.quantity, 0), note: `${items.length} variants tracked`, icon: Boxes, accent: "text-bone" },
    { label: "Low stock", value: lowCount, note: "At or below alert threshold", icon: AlertTriangle, accent: lowCount > 0 ? "text-[#ffb37a]" : "text-acid" },
    { label: "Out of stock", value: outCount, note: outCount > 0 ? "Restock or hide from store" : "Nothing is sold out", icon: PackageCheck, accent: outCount > 0 ? "text-[#ff8f7a]" : "text-acid" }
  ];
  return (
    <dl className="mb-7 grid gap-3 sm:grid-cols-3">
      {stats.map(({ label, value, note, icon: Icon, accent }) => (
        <div key={label} className="border border-line bg-coal p-5">
          <dt className="flex items-start justify-between gap-3 font-mono text-[10px] uppercase tracking-wider text-ash">
            {label} <Icon className={`h-4 w-4 ${accent}`} aria-hidden="true" />
          </dt>
          <dd className={`mt-3 font-display text-[clamp(2rem,3vw,2.6rem)] leading-none ${accent}`}>{value.toLocaleString("en-IN")}</dd>
          <dd className="mt-2.5 font-mono text-[10px] text-ash">{note}</dd>
        </div>
      ))}
    </dl>
  );
}

export function InventoryModal({
  open,
  productName,
  items,
  onClose,
  onChanged
}: {
  open: boolean;
  productName: string;
  items: InventoryItem[];
  onClose: () => void;
  onChanged: (stock: StockUpdate) => void;
}) {
  const dialog = useDialogFocus(open);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);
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
        <div className="fixed inset-0 z-[155] flex items-center justify-center p-2 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="inventory-modal-title">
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
            ref={dialog}
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[calc(100dvh-16px)] w-full max-w-2xl flex-col border border-line bg-[#111] shadow-2xl sm:max-h-[92dvh]"
          >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-acid">Quick stock manager</p>
                <h2 id="inventory-modal-title" className="mt-1 font-display text-[28px] uppercase leading-none text-bone">
                  {productName}
                </h2>
                <p className="mt-2 text-[12px] leading-relaxed text-ash">
                  Use − / + for one unit. Stock changes save immediately.
                </p>
              </div>
              <button
                type="button"
                data-initial-focus
                onClick={onClose}
                aria-label="Close stock manager"
                className="flex h-11 w-11 shrink-0 items-center justify-center border border-line text-bone transition-colors hover:border-acid hover:text-acid"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain p-2.5 sm:p-5">
              <InventoryManager initialItems={items} onChanged={onChanged} />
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
