"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, Loader2, RefreshCw } from "lucide-react";
import { ORDER_STATUSES, ORDER_STATUS_COPY, type OrderStatus } from "@/lib/constants";

export function OrderStatusUpdater({
  orderId,
  currentStatus,
  paymentMethod,
  paymentStatus
}: {
  orderId: string;
  currentStatus: string;
  paymentMethod: string;
  paymentStatus: string;
}) {
  const router = useRouter();
  const [next, setNext] = useState(currentStatus);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  async function save() {
    if (saving || next === currentStatus) return;
    setSaving(true);
    setError(null);
    setFlash(null);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next })
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not update order status.");
        setSaving(false);
        return;
      }
      setFlash(`Status updated to ${ORDER_STATUS_COPY[next as OrderStatus] || next}.`);
      setSaving(false);
      router.refresh();
    } catch {
      setError("Network error. Status was not updated.");
      setSaving(false);
    }
  }

  return (
    <div className="border border-line bg-[#0D0D0D]">
      <div className="border-b border-line px-5 py-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-acid">Order management</p>
        <h2 className="mt-1 font-display text-[26px] uppercase leading-none text-bone">Update status</h2>
      </div>
      <div className="p-5">
        <label htmlFor="order-status-select" className="field-label">
          Order status
        </label>
        <select
          id="order-status-select"
          value={next}
          onChange={(e) => {
            setNext(e.target.value);
            setFlash(null);
            setError(null);
          }}
          disabled={saving}
          className="field appearance-none font-condensed !text-[17px] font-bold uppercase tracking-[0.06em]"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_COPY[s]}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={save}
          disabled={saving || next === currentStatus}
          className="btn-acid mt-3 h-[46px] w-full !py-0 text-[14px]"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          {saving ? "Updating…" : next === currentStatus ? "No change" : `Mark as ${ORDER_STATUS_COPY[next as OrderStatus]}`}
        </button>
        {flash && (
          <p role="status" className="mt-3 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-acid">
            <Check className="h-3.5 w-3.5" /> {flash}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-3 flex items-start gap-1.5 text-[12px] leading-relaxed text-[#ff8f7a]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
          </p>
        )}
        <p className="mt-4 border-t border-line pt-3.5 text-[12px] leading-relaxed text-ash">
          Statuses: Pending → Confirmed → Processing → Shipped → Delivered, or Cancelled. Updating status does not
          automatically change payment status (currently{" "}
          <span className="font-mono text-bone/80">{paymentStatus}</span> via{" "}
          <span className="font-mono text-bone/80">{paymentMethod}</span>). Cancelled orders release their reserved
          stock back to inventory.
        </p>
      </div>
    </div>
  );
}
