import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CircleDollarSign,
  Clock,
  Home,
  MapPin,
  Package,
  Phone,
  Mail,
  Truck,
  XCircle
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatNPR } from "@/lib/money";
import { ORDER_STATUS_COPY, PAYMENT_METHOD_COPY, type OrderStatus } from "@/lib/constants";
import { getPaymentAdapter } from "@/lib/payments";
import { ArtImage } from "@/components/art-image";
import { PrintButton } from "@/components/order/print-button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order confirmation",
  robots: { index: false, follow: false }
};

type Props = {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ token?: string | string[] }>;
};

const STEPS: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

const PAYMENT_STATUS_COPY: Record<string, string> = {
  PENDING: "Payment pending",
  AWAITING_VERIFICATION: "Awaiting payment verification",
  PAID: "Paid",
  FAILED: "Payment failed",
  REFUNDED: "Refunded",
  CANCELLED: "Payment cancelled"
};

export default async function OrderPage({ params, searchParams }: Props) {
  const { orderNumber } = await params;
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : "";

  const order = token
    ? await prisma.order.findFirst({
        where: { orderNumber, accessToken: token },
        include: {
          items: { orderBy: { id: "asc" } },
          payments: { orderBy: { createdAt: "desc" } }
        }
      })
    : null;

  if (!order) {
    return (
      <section className="relative overflow-hidden bg-ink py-24 sm:py-32">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute right-1/4 top-1/4 h-80 w-80 rounded-full bg-violet/25 blur-[100px]" />
        <div className="container-x relative max-w-2xl text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-acid">Order lookup / Access denied</p>
          <h1 className="mt-4 font-display text-[clamp(3rem,8vw,6.4rem)] uppercase leading-[0.86] text-bone">
            Wrong door.
            <br />
            <span className="text-outline">Or lost key.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-ash">
            We couldn&apos;t find an order matching that number and private access token. Order links are unique to each
            guest checkout — use the exact link from your confirmation page, or get in touch and we&apos;ll help track
            it down.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-acid">
              Back to the collection <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="btn-outline">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const isTest = order.paymentMethod === "TEST";
  const isCod = order.paymentMethod === "COD";
  const isBank = order.paymentMethod === "BANK_TRANSFER";
  const isCancelled = order.status === "CANCELLED";
  const isPaid = order.paymentStatus === "PAID";
  const stepIndex = STEPS.indexOf(order.status as OrderStatus);
  const bankAdapter = getPaymentAdapter("BANK_TRANSFER");
  const bankDetails = isBank ? bankAdapter?.publicConfig().bankDetails : undefined;

  const paymentStatusLabel =
    isTest && isPaid
      ? "Paid — simulated test payment"
      : isPaid
        ? PAYMENT_STATUS_COPY.PAID
        : PAYMENT_STATUS_COPY[order.paymentStatus] || order.paymentStatus;

  return (
    <div className="relative overflow-hidden bg-ink">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-35" />
      <div className="pointer-events-none absolute -left-40 top-0 h-[480px] w-[480px] rounded-full bg-violet/25 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 top-1/3 h-[380px] w-[380px] rounded-full bg-acid/[0.05] blur-[110px]" />

      <div className="container-x relative pb-20 pt-8 sm:pt-10">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
          <Link href="/" className="transition-colors hover:text-acid">
            Home
          </Link>
          <span>/</span>
          <span className="text-bone">Order {order.orderNumber}</span>
        </nav>

        {/* Test mode banner */}
        {isTest && (
          <div className="mt-6 flex flex-col gap-2 border border-lilac/60 bg-violet/20 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2.5 font-mono text-[10px] font-bold uppercase leading-relaxed tracking-[0.14em] text-bone">
              <CircleDollarSign className="mt-0.5 h-4 w-4 shrink-0 text-acid" />
              Test checkout — simulated payment. No real money moved and no payment gateway was contacted.
            </p>
            <span className="shrink-0 self-start bg-violet px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-bone sm:self-auto">
              Dev only
            </span>
          </div>
        )}

        {isCancelled && (
          <div className="mt-6 flex items-start gap-3 border border-[#ff8f7a]/60 bg-[#ff8f7a]/10 px-4 py-3.5">
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#ff8f7a]" />
            <p className="text-sm leading-relaxed text-bone/85">
              This order has been <strong>cancelled</strong> and will not be dispatched. If you already paid, contact
              us at stickynepal@gmail.com and we&apos;ll sort it out.
            </p>
          </div>
        )}

        {/* Hero */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow mb-4 flex items-center gap-2">
              <span className="h-1.5 w-6 bg-acid" /> Order confirmation / {order.orderNumber}
            </p>
            <h1 className="font-display text-[clamp(3.2rem,8.2vw,7.6rem)] uppercase leading-[0.84] text-bone">
              {isCancelled ? (
                <>
                  Order <span className="text-outline">cancelled.</span>
                </>
              ) : isCod ? (
                <>
                  Order <span className="text-outline">locked in.</span>
                </>
              ) : (
                <>
                  It&apos;s <span className="text-acid">official.</span>
                </>
              )}
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ash sm:text-[16px]">
              Thanks, {order.customerName.split(" ")[0]}. Your order is recorded under{" "}
              <span className="font-mono text-bone">{order.orderNumber}</span>. Bookmark this private page — it&apos;s
              your receipt and live status tracker. Don&apos;t share the link publicly.
            </p>
          </div>
          <div className="lg:col-span-4">
            <div className="border border-line bg-coal p-5">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">Order number</p>
              <p className="mt-1.5 font-mono text-[22px] font-bold tracking-[0.04em] text-bone">{order.orderNumber}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] ${
                    isCancelled ? "bg-[#ff8f7a]/20 text-[#ff8f7a]" : "bg-acid text-ink"
                  }`}
                >
                  {ORDER_STATUS_COPY[order.status as OrderStatus] || order.status}
                </span>
                <span className="inline-flex items-center gap-1.5 border border-line px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-bone/80">
                  {paymentStatusLabel}
                </span>
              </div>
              <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.14em] text-ash/70">
                Placed{" "}
                {new Date(order.createdAt).toLocaleString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                })}{" "}
                · NPT
              </p>
            </div>
          </div>
        </div>

        {/* Payment instructions */}
        {!isCancelled && (isCod || isBank) && (
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {isCod && (
              <div className="border border-line bg-coal p-5 sm:p-6">
                <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-acid">
                  <CircleDollarSign className="h-4 w-4" /> Cash on Delivery
                </p>
                <p className="mt-3 text-sm leading-relaxed text-bone/80">
                  Please keep <strong className="text-bone">{formatNPR(order.totalPaisa)}</strong> in cash ready when
                  your order arrives. Our team will call {order.phone} to confirm before dispatch. The order stays{" "}
                  <strong>Pending</strong> until we confirm it.
                </p>
              </div>
            )}
            {isBank && (
              <div className="border border-line bg-coal p-5 sm:p-6">
                <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-acid">
                  <Clock className="h-4 w-4" /> Bank transfer — awaiting verification
                </p>
                <p className="mt-3 text-sm leading-relaxed text-bone/80">
                  Transfer <strong className="text-bone">{formatNPR(order.totalPaisa)}</strong> using order number{" "}
                  <span className="font-mono">{order.orderNumber}</span> as the reference, then email the receipt to
                  stickynepal@gmail.com.
                </p>
                {bankDetails && (
                  <pre className="mt-3 whitespace-pre-wrap border border-line bg-ink p-3 font-mono text-[11px] leading-relaxed text-bone">
                    {bankDetails}
                  </pre>
                )}
              </div>
            )}
          </div>
        )}

        {/* Status tracker */}
        {!isCancelled && (
          <div className="mt-8 border border-line bg-coal p-5 sm:p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">Order progress</p>
            <ol className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-5">
              {STEPS.map((step, i) => {
                const reached = stepIndex >= i;
                const current = stepIndex === i;
                return (
                  <li key={step} className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[9px] font-bold ${
                        reached ? "border-acid bg-acid text-ink" : "border-line text-ash"
                      }`}
                    >
                      {reached ? <Check className="h-3 w-3" /> : i + 1}
                    </span>
                    <span>
                      <span
                        className={`block font-condensed text-[16px] font-bold uppercase leading-none tracking-[0.08em] ${
                          current ? "text-acid" : reached ? "text-bone" : "text-ash/70"
                        }`}
                      >
                        {ORDER_STATUS_COPY[step]}
                      </span>
                      <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.14em] text-ash/70">
                        {current ? "Current status" : reached ? "Done" : "Up next"}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-5 border-t border-line pt-4 text-[13px] leading-relaxed text-ash">
              This page always shows the latest status — refresh it any time. Need to change something?{" "}
              <Link href="/contact" className="text-acid underline decoration-acid/40 underline-offset-4 hover:text-bone">
                Contact us
              </Link>{" "}
              with your order number.
            </p>
          </div>
        )}

        {/* Main grid */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {/* Items */}
            <section className="border border-line bg-coal" aria-labelledby="order-items-heading">
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
                <h2 id="order-items-heading" className="font-display text-[26px] uppercase leading-none text-bone">
                  In this order
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ash">
                  {order.items.reduce((s, i) => s + i.quantity, 0)} item{order.items.reduce((s, i) => s + i.quantity, 0) === 1 ? "" : "s"}
                </span>
              </div>
              <ul className="divide-y divide-line/70">
                {order.items.map((item) => {
                  const href = `/product/${item.slug}`;
                  return (
                    <li key={item.id} className="p-5 sm:p-6">
                      <div className="flex gap-4">
                        <Link
                          href={href}
                          className="relative block h-[104px] w-[84px] shrink-0 overflow-hidden border border-line bg-ink"
                        >
                          {item.image && (
                            <ArtImage src={item.image} alt={item.name} fill sizes="84px" className="object-cover" />
                          )}
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row">
                          <div className="min-w-0">
                            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ash">
                              Item · Qty {item.quantity}
                            </p>
                            <Link
                              href={href}
                              className="mt-1 block font-condensed text-[21px] font-bold uppercase leading-[1.02] tracking-[0.04em] text-bone transition-colors hover:text-acid"
                            >
                              {item.name}
                            </Link>
                            {item.variantLabel && (
                              <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ash">
                                {item.variantLabel} · {item.sku}
                              </p>
                            )}
                            {!item.variantLabel && (
                              <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ash">{item.sku}</p>
                            )}
                          </div>
                          <div className="shrink-0 text-left sm:text-right">
                            <p className="font-mono text-[14px] font-bold text-bone">{formatNPR(item.lineTotalPaisa)}</p>
                            {item.quantity > 1 && (
                              <p className="mt-1 font-mono text-[9px] text-ash">{formatNPR(item.unitPricePaisa)} each</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Delivery details */}
            <section className="border border-line bg-coal" aria-labelledby="delivery-heading">
              <div className="border-b border-line px-5 py-4 sm:px-6">
                <h2 id="delivery-heading" className="font-display text-[26px] uppercase leading-none text-bone">
                  Delivery details
                </h2>
              </div>
              <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">Customer</p>
                  <p className="mt-2 font-condensed text-[19px] font-bold uppercase tracking-[0.05em] text-bone">
                    {order.customerName}
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-bone/80">
                    <Phone className="h-3.5 w-3.5 text-violet" /> {order.phone}
                  </p>
                  <p className="mt-1.5 flex items-center gap-2 break-all text-sm text-bone/80">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-violet" /> {order.email}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">Ship to</p>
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
                </div>
                {order.notes && (
                  <div className="sm:col-span-2">
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">Order notes</p>
                    <p className="mt-2 border-l-2 border-line pl-3 text-sm leading-relaxed text-bone/80">{order.notes}</p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Summary sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-[94px] space-y-4">
              <section className="border border-line bg-[#0D0D0D]" aria-labelledby="summary-heading">
                <div className="border-b border-line px-5 py-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-acid">Receipt</p>
                  <h2 id="summary-heading" className="font-display text-[26px] uppercase leading-none text-bone">
                    Order totals
                  </h2>
                </div>
                <div className="px-5 py-4">
                  <dl className="space-y-2.5 font-mono text-[12px]">
                    <div className="flex justify-between gap-4">
                      <dt className="text-ash">Subtotal</dt>
                      <dd className="text-bone">{formatNPR(order.subtotalPaisa)}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-ash">Shipping fee</dt>
                      <dd className={order.shippingPaisa === 0 ? "text-acid" : "text-bone"}>
                        {order.shippingPaisa === 0 ? "FREE" : formatNPR(order.shippingPaisa)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-ash">Payment method</dt>
                      <dd className="text-right text-bone">{PAYMENT_METHOD_COPY[order.paymentMethod] || order.paymentMethod}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-ash">Payment status</dt>
                      <dd className={`text-right ${isPaid ? "text-acid" : "text-bone"}`}>{paymentStatusLabel}</dd>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-line pt-3.5">
                      <dt className="font-condensed text-[18px] font-bold uppercase tracking-[0.12em] text-bone">Total</dt>
                      <dd className="font-mono text-[22px] font-bold text-acid">{formatNPR(order.totalPaisa)}</dd>
                    </div>
                  </dl>
                  <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ash/65">
                    {order.currency} · Amounts in Nepalese Rupees
                  </p>

                  {order.payments[0] && (
                    <div className="mt-4 border-t border-line pt-4 font-mono text-[10px] leading-relaxed text-ash">
                      <p>
                        Payment record: <span className="text-bone/85">{order.payments[0].provider}</span> ·{" "}
                        <span className="text-bone/85">{order.payments[0].status}</span>
                      </p>
                      {order.payments[0].reference && (
                        <p className="mt-1 break-all">
                          Reference: <span className="text-bone/85">{order.payments[0].reference}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </section>

              <div className="grid gap-2.5 print:hidden">
                <Link href="/shop" className="btn-acid w-full">
                  Continue shopping <ArrowRight className="h-4 w-4" />
                </Link>
                <div className="grid grid-cols-2 gap-2.5">
                  <PrintButton />
                  <Link href="/" className="btn-outline !py-3.5 !text-[14px]">
                    <Home className="h-4 w-4" /> Home
                  </Link>
                </div>
              </div>

              <div className="border border-line bg-coal p-4">
                <p className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ash">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
                  <span>
                    Orders dispatch from Kathmandu within 2–4 working days (posters and murals are printed to order and
                    take a little longer). Delivery usually takes 1–3 days in the valley and 3–7 days outside.
                  </span>
                </p>
                <Link
                  href="/shipping"
                  className="link-underline mt-3 inline-flex items-center gap-1.5 font-condensed text-[14px] font-bold uppercase tracking-[0.14em] text-bone/80 hover:text-acid"
                >
                  <Package className="h-3.5 w-3.5" /> Shipping information
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
