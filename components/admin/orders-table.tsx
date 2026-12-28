"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowUpRight, Loader2, Search } from "lucide-react";
import { clsx } from "clsx";
import { formatNPR } from "@/lib/money";
import { ORDER_STATUSES, ORDER_STATUS_COPY, PAYMENT_METHOD_COPY, type OrderStatus } from "@/lib/constants";

export type AdminOrderRow = {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string;
  district: string;
  province: string;
  totalPaisa: number;
  itemCount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
};

export const STATUS_BADGE: Record<string, string> = {
  PENDING: "bg-violet/25 text-bone border-violet/50",
  CONFIRMED: "bg-acid/15 text-acid border-acid/40",
  PROCESSING: "bg-lilac/15 text-lilac border-lilac/40",
  SHIPPED: "bg-bone/10 text-bone border-bone/30",
  DELIVERED: "bg-acid text-ink border-acid",
  CANCELLED: "bg-[#ff8f7a]/10 text-[#ff8f7a] border-[#ff8f7a]/40"
};

export function OrdersTable({ initialOrders }: { initialOrders: AdminOrderRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialOrders);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setRows(initialOrders), [initialOrders]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: rows.length };
    for (const s of ORDER_STATUSES) map[s] = rows.filter((r) => r.status === s).length;
    return map;
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (status !== "ALL" && r.status !== status) return false;
      if (q && ![r.orderNumber, r.customerName, r.phone, r.email, r.district].join(" ").toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, query, status]);

  async function changeStatus(order: AdminOrderRow, next: string) {
    if (next === order.status || updatingId) return;
    setUpdatingId(order.id);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next })
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; order?: { status: string } };
      if (!res.ok || !data.ok || !data.order) {
        setError(data.error || "Could not update order status.");
        setUpdatingId(null);
        return;
      }
      setRows((prev) => prev.map((r) => (r.id === order.id ? { ...r, status: data.order!.status } : r)));
      setUpdatingId(null);
      router.refresh();
    } catch {
      setError("Network error. Could not update order status.");
      setUpdatingId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-acid">Orders / {rows.length} total</p>
          <h1 className="mt-2 font-display text-[clamp(2.8rem,5.5vw,5rem)] uppercase leading-[0.86] text-bone">
            Orders<span className="text-acid">.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ash">
            Every order, customer and delivery detail in one place. Update status inline or open an order for the full
            receipt, address and payment record.
          </p>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-6 flex items-start gap-2.5 border border-[#ff8f7a]/50 bg-[#ff8f7a]/10 px-4 py-3 text-sm text-bone">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8f7a]" />
          {error}
        </div>
      )}

      {/* status tabs */}
      <div className="mt-6 flex flex-wrap gap-1.5">
        {["ALL", ...ORDER_STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatus(s)}
            className={clsx(
              "border px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors",
              status === s
                ? "border-acid bg-acid text-ink"
                : "border-line bg-coal text-bone/75 hover:border-bone/50 hover:text-bone"
            )}
          >
            {s === "ALL" ? "All" : ORDER_STATUS_COPY[s as OrderStatus]}{" "}
            <span className={status === s ? "text-ink/60" : "text-ash"}>({counts[s] ?? 0})</span>
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-col gap-3 border border-line bg-coal p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="admin-order-search" className="sr-only">
            Search orders
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
          <input
            id="admin-order-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order number, customer, phone, email or district…"
            className="field !py-2.5 !pl-9 !text-[13px]"
          />
        </div>
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ash">
          Showing {filtered.length} of {rows.length}
        </p>
      </div>

      <div className="mt-4 overflow-x-auto border border-line bg-coal">
        <table className="w-full min-w-[1050px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-[#0D0D0D]">
              {["Order", "Customer", "Items", "Total", "Payment", "Status", "Update status", ""].map((h) => (
                <th key={h} className="px-4 py-3 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-ash first:pl-5">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id} className="border-b border-line/60 transition-colors last:border-b-0 hover:bg-ink/50">
                <td className="px-4 py-3.5 pl-5">
                  <Link href={`/admin/orders/${o.id}`} className="font-mono text-[11px] font-bold text-bone hover:text-acid">
                    {o.orderNumber}
                  </Link>
                  <p className="mt-1 font-mono text-[9px] text-ash">
                    {new Date(o.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-condensed text-[17px] font-semibold uppercase leading-none tracking-[0.04em] text-bone">
                    {o.customerName}
                  </p>
                  <p className="mt-1.5 font-mono text-[9px] text-ash">
                    {o.phone} · {o.district}
                  </p>
                </td>
                <td className="px-4 py-3.5 font-mono text-[11px] text-bone/80">{o.itemCount}</td>
                <td className="px-4 py-3.5 font-mono text-[11px] font-bold text-bone">{formatNPR(o.totalPaisa)}</td>
                <td className="px-4 py-3.5">
                  <p className="font-mono text-[10px] text-bone/80">{PAYMENT_METHOD_COPY[o.paymentMethod] || o.paymentMethod}</p>
                  <p className={clsx("mt-0.5 font-mono text-[8px] uppercase tracking-[0.08em]", o.paymentStatus === "PAID" ? "text-acid" : "text-ash")}>
                    {o.paymentStatus}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <span className={clsx("inline-flex border px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.12em]", STATUS_BADGE[o.status] || "border-line text-bone")}>
                    {ORDER_STATUS_COPY[o.status as OrderStatus] || o.status}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="relative">
                    <label htmlFor={`status-${o.id}`} className="sr-only">
                      Update status for {o.orderNumber}
                    </label>
                    <select
                      id={`status-${o.id}`}
                      value={o.status}
                      disabled={updatingId === o.id}
                      onChange={(e) => changeStatus(o, e.target.value)}
                      className="h-9 w-[138px] appearance-none border border-line bg-ink px-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-bone transition-colors hover:border-acid focus:border-acid focus:outline-none disabled:opacity-50"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {ORDER_STATUS_COPY[s]}
                        </option>
                      ))}
                    </select>
                    {updatingId === o.id && (
                      <Loader2 className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-acid" />
                    )}
                  </div>
                </td>
                <td className="px-4 py-3.5 pr-5 text-right">
                  <Link
                    href={`/admin/orders/${o.id}`}
                    aria-label={`View order ${o.orderNumber}`}
                    className="inline-flex h-8 w-8 items-center justify-center border border-line text-bone/75 transition-colors hover:border-acid hover:text-acid"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="px-5 py-14 text-center">
            <p className="font-condensed text-[21px] font-bold uppercase tracking-[0.06em] text-bone">
              {rows.length === 0 ? "No orders yet" : "No orders match those filters"}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ash">
              {rows.length === 0
                ? "Place a test order from the storefront and it will appear here instantly with full delivery and payment details."
                : "Try a different search term or status tab."}
            </p>
            {rows.length === 0 ? (
              <Link href="/" target="_blank" className="btn-outline mt-5 !py-3 !text-[13px]">
                Open storefront <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setStatus("ALL");
                  setQuery("");
                }}
                className="btn-outline mt-5 !py-3 !text-[13px]"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
