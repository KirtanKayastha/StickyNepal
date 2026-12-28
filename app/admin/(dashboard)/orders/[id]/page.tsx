import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  MapPin,
  Phone,
  Receipt,
  StickyNote
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatNPR } from "@/lib/money";
import { ORDER_STATUS_COPY, PAYMENT_METHOD_COPY, type OrderStatus } from "@/lib/constants";
import { ArtImage } from "@/components/art-image";
import { OrderStatusUpdater } from "@/components/admin/order-status-updater";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Order details — Admin" };

const STATUS_BADGE: Record<string, string> = {
  PENDING: "bg-violet/25 text-bone border-violet/50",
  CONFIRMED: "bg-acid/15 text-acid border-acid/40",
  PROCESSING: "bg-lilac/15 text-lilac border-lilac/40",
  SHIPPED: "bg-bone/10 text-bone border-bone/30",
  DELIVERED: "bg-acid text-ink border-acid",
  CANCELLED: "bg-[#ff8f7a]/10 text-[#ff8f7a] border-[#ff8f7a]/40"
};

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { orderBy: { id: "asc" } }, payments: { orderBy: { createdAt: "desc" } } }
  });
  if (!order) notFound();

  const payment = order.payments[0];
  let metadataPretty: string | null = null;
  if (payment?.metadata) {
    try {
      metadataPretty = JSON.stringify(JSON.parse(payment.metadata), null, 2);
    } catch {
      metadataPretty = payment.metadata;
    }
  }

  return (
    <div>
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ash transition-colors hover:text-acid"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to orders
      </Link>

      <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-acid">Orders / {order.orderNumber}</p>
          <h1 className="mt-2 font-display text-[clamp(2.6rem,5vw,4.8rem)] uppercase leading-[0.86] text-bone">
            {order.orderNumber}
          </h1>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ash">
            Placed{" "}
            {new Date(order.createdAt).toLocaleString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit"
            })}{" "}
            · Updated{" "}
            {new Date(order.updatedAt).toLocaleString("en-GB", {
              day: "2-digit",
              month: "short",
              hour: "2-digit",
              minute: "2-digit"
            })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center border px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] ${
              STATUS_BADGE[order.status] || "border-line text-bone"
            }`}
          >
            {ORDER_STATUS_COPY[order.status as OrderStatus] || order.status}
          </span>
          <span className="inline-flex items-center border border-line bg-coal px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-bone/80">
            {PAYMENT_METHOD_COPY[order.paymentMethod] || order.paymentMethod} · {order.paymentStatus}
          </span>
        </div>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          {/* Items */}
          <section className="border border-line bg-coal">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div className="flex items-center gap-2.5">
                <Receipt className="h-4 w-4 text-acid" />
                <h2 className="font-display text-[24px] uppercase leading-none text-bone">Items ordered</h2>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ash">
                {order.items.reduce((s, i) => s + i.quantity, 0)} units
              </span>
            </div>
            <ul className="divide-y divide-line/70">
              {order.items.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <div className="relative h-[86px] w-[68px] shrink-0 overflow-hidden border border-line bg-ink">
                    {item.image && <ArtImage src={item.image} alt={item.name} fill sizes="68px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-condensed text-[19px] font-bold uppercase leading-tight tracking-[0.04em] text-bone">
                      {item.name}
                    </p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ash">
                      {item.variantLabel ? `${item.variantLabel} · ` : ""}
                      {item.sku}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-ash/70">
                      {formatNPR(item.unitPricePaisa)} × {item.quantity}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-[13px] font-bold text-bone">{formatNPR(item.lineTotalPaisa)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Customer + delivery */}
          <section className="border border-line bg-coal">
            <div className="border-b border-line px-5 py-4">
              <h2 className="font-display text-[24px] uppercase leading-none text-bone">Customer &amp; delivery</h2>
            </div>
            <div className="grid gap-6 p-5 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">Customer</p>
                <p className="mt-2 font-condensed text-[21px] font-bold uppercase leading-tight tracking-[0.04em] text-bone">
                  {order.customerName}
                </p>
                <a href={`tel:${order.phone}`} className="mt-2.5 flex items-center gap-2 text-sm text-bone/80 hover:text-acid">
                  <Phone className="h-3.5 w-3.5 text-violet" /> {order.phone}
                </a>
                <a href={`mailto:${order.email}`} className="mt-1.5 flex items-center gap-2 break-all text-sm text-bone/80 hover:text-acid">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-violet" /> {order.email}
                </a>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">Delivery address</p>
                <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-bone/85">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
                  <span>
                    {order.addressLine}
                    <br />
                    {order.city}, {order.district}
                    <br />
                    {order.province}, Nepal
                  </span>
                </p>
                <p className="mt-3 inline-flex items-center border border-line px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-bone/70">
                  {order.items.reduce((s, i) => s + i.quantity, 0)} item{order.items.reduce((s, i) => s + i.quantity, 0) === 1 ? "" : "s"} to ship
                </p>
              </div>
              {order.notes && (
                <div className="sm:col-span-2">
                  <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-ash">
                    <StickyNote className="h-3.5 w-3.5" /> Customer order notes
                  </p>
                  <p className="mt-2 whitespace-pre-line border-l-2 border-line pl-3.5 text-sm leading-relaxed text-bone/85">
                    {order.notes}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Payment record */}
          <section className="border border-line bg-coal">
            <div className="border-b border-line px-5 py-4">
              <h2 className="font-display text-[24px] uppercase leading-none text-bone">Payment record</h2>
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">Method</p>
                <p className="mt-1.5 font-condensed text-[19px] font-bold uppercase tracking-[0.05em] text-bone">
                  {PAYMENT_METHOD_COPY[order.paymentMethod] || order.paymentMethod}
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ash">
                  Payment status: <span className={order.paymentStatus === "PAID" ? "text-acid" : "text-bone"}>{order.paymentStatus}</span>
                </p>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">Payment record</p>
                {payment ? (
                  <>
                    <p className="mt-1.5 font-mono text-[11px] text-bone/85">
                      {payment.provider} · {payment.status} · {formatNPR(payment.amountPaisa)}
                    </p>
                    {payment.reference && <p className="mt-1 break-all font-mono text-[10px] text-ash">Ref: {payment.reference}</p>}
                  </>
                ) : (
                  <p className="mt-1.5 text-sm text-ash">No payment record.</p>
                )}
              </div>
              {metadataPretty && (
                <div className="sm:col-span-2">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">Metadata</p>
                  <pre className="mt-2 overflow-x-auto border border-line bg-ink p-3.5 font-mono text-[11px] leading-relaxed text-bone/80">
                    {metadataPretty}
                  </pre>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="xl:col-span-4">
          <div className="space-y-4 xl:sticky xl:top-[96px]">
            <OrderStatusUpdater
              orderId={order.id}
              currentStatus={order.status}
              paymentMethod={order.paymentMethod}
              paymentStatus={order.paymentStatus}
            />

            <section className="border border-line bg-[#0D0D0D]">
              <div className="border-b border-line px-5 py-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-acid">Totals</p>
                <h2 className="mt-1 font-display text-[24px] uppercase leading-none text-bone">Order value</h2>
              </div>
              <dl className="space-y-2.5 px-5 py-4 font-mono text-[12px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-ash">Subtotal</dt>
                  <dd className="text-bone">{formatNPR(order.subtotalPaisa)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ash">Shipping</dt>
                  <dd className={order.shippingPaisa === 0 ? "text-acid" : "text-bone"}>
                    {order.shippingPaisa === 0 ? "FREE" : formatNPR(order.shippingPaisa)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-line pt-3.5">
                  <dt className="font-condensed text-[18px] font-bold uppercase tracking-[0.1em] text-bone">Total</dt>
                  <dd className="text-[21px] font-bold text-acid">{formatNPR(order.totalPaisa)}</dd>
                </div>
              </dl>
            </section>

            <div className="grid gap-2">
              <Link href="/admin/inventory" className="btn-outline w-full !py-3.5 !text-[13px]">
                Manage inventory
              </Link>
              <Link href="/admin/orders" className="btn-outline w-full !py-3.5 !text-[13px]">
                <ArrowLeft className="h-4 w-4" /> All orders
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
