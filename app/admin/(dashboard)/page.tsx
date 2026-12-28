import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CircleDollarSign,
  ClipboardList,
  FolderKanban,
  Package,
  PackagePlus,
  ShoppingBag,
  TrendingUp
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatNPR } from "@/lib/money";
import { ORDER_STATUS_COPY, PAYMENT_METHOD_COPY, type OrderStatus } from "@/lib/constants";
import { getPublicPaymentMethods } from "@/lib/payments";

export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-violet/25 text-bone border-violet/50",
  CONFIRMED: "bg-acid/15 text-acid border-acid/40",
  PROCESSING: "bg-lilac/15 text-lilac border-lilac/40",
  SHIPPED: "bg-bone/10 text-bone border-bone/30",
  DELIVERED: "bg-acid text-ink border-acid",
  CANCELLED: "bg-[#ff8f7a]/10 text-[#ff8f7a] border-[#ff8f7a]/40"
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center border px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em] ${
        STATUS_STYLES[status] || "border-line text-bone"
      }`}
    >
      {ORDER_STATUS_COPY[status as OrderStatus] || status}
    </span>
  );
}

export default async function AdminOverviewPage() {
  const [
    totalOrders,
    revenueAgg,
    itemsAgg,
    pendingOrders,
    inventories,
    recentOrders,
    activeProducts,
    totalCategories
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({
      _sum: { totalPaisa: true },
      where: { status: { not: "CANCELLED" }, paymentStatus: { not: "FAILED" } }
    }),
    prisma.orderItem.aggregate({
      _sum: { quantity: true },
      where: { order: { status: { not: "CANCELLED" } } }
    }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.inventory.findMany({
      include: { variant: { include: { product: { include: { category: true } } } } },
      orderBy: { quantity: "asc" }
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { _count: { select: { items: true } } }
    }),
    prisma.product.count({ where: { status: "ACTIVE" } }),
    prisma.category.count()
  ]);

  const lowStock = inventories.filter(
    (i) => i.variant.product.status !== "ARCHIVED" && i.quantity <= i.lowStockThreshold
  );
  const lowStockProducts = new Set(lowStock.map((i) => i.variant.productId)).size;
  const outOfStock = lowStock.filter((i) => i.quantity === 0).length;
  const revenue = revenueAgg._sum.totalPaisa ?? 0;
  const sold = itemsAgg._sum.quantity ?? 0;
  const methods = getPublicPaymentMethods();

  const stats = [
    {
      label: "Total orders",
      value: totalOrders.toLocaleString("en-IN"),
      note: `${pendingOrders} pending confirmation`,
      icon: ShoppingBag,
      accent: "text-acid"
    },
    {
      label: "Total revenue",
      value: formatNPR(revenue),
      note: "Non-cancelled orders · incl. COD & test",
      icon: CircleDollarSign,
      accent: "text-bone"
    },
    {
      label: "Products sold",
      value: sold.toLocaleString("en-IN"),
      note: "Units across non-cancelled orders",
      icon: TrendingUp,
      accent: "text-lilac"
    },
    {
      label: "Pending orders",
      value: pendingOrders.toLocaleString("en-IN"),
      note: pendingOrders > 0 ? "Waiting for confirmation" : "All caught up",
      icon: ClipboardList,
      accent: pendingOrders > 0 ? "text-[#ffb37a]" : "text-acid"
    },
    {
      label: "Low-stock products",
      value: lowStockProducts.toLocaleString("en-IN"),
      note: `${lowStock.length} variant${lowStock.length === 1 ? "" : "s"} at/below threshold${outOfStock ? ` · ${outOfStock} out of stock` : ""}`,
      icon: AlertTriangle,
      accent: lowStockProducts > 0 ? "text-[#ffb37a]" : "text-acid"
    }
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-acid">Overview / Store pulse</p>
          <h1 className="mt-2 font-display text-[clamp(2.8rem,5.5vw,5rem)] uppercase leading-[0.86] text-bone">
            Dashboard<span className="text-acid">.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ash">
            A live snapshot of orders, revenue, inventory and payment configuration. All figures come straight from
            your database.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/products/new" className="btn-acid !py-3.5 !text-[14px]">
            <PackagePlus className="h-4 w-4" /> Add product
          </Link>
          <Link href="/admin/orders" className="btn-outline !py-3.5 !text-[14px]">
            View orders <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="relative overflow-hidden border border-line bg-coal p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">{s.label}</p>
              <s.icon className={`h-4 w-4 ${s.accent}`} />
            </div>
            <p className={`mt-4 font-display text-[clamp(2.1rem,3vw,2.7rem)] leading-none ${s.accent}`}>{s.value}</p>
            <p className="mt-3 font-mono text-[9px] uppercase leading-relaxed tracking-[0.08em] text-ash/75">{s.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-12">
        {/* Recent orders */}
        <section className="xl:col-span-8">
          <div className="border border-line bg-coal">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-acid">Latest activity</p>
                <h2 className="mt-1 font-display text-[26px] uppercase leading-none text-bone">Recent orders</h2>
              </div>
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-bone/75 transition-colors hover:text-acid"
              >
                All orders <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <ShoppingBag className="mx-auto h-8 w-8 text-ash/50" />
                <p className="mt-4 font-condensed text-[20px] font-bold uppercase tracking-[0.06em] text-bone">
                  No orders yet
                </p>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ash">
                  When a customer completes checkout, their order appears here with full delivery and payment details.
                </p>
                <Link href="/" target="_blank" className="btn-outline mt-5 !py-3 !text-[13px]">
                  Open storefront <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-line/80">
                      {["Order", "Customer", "Items", "Total", "Payment", "Status", ""].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-ash first:pl-5"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((o) => (
                      <tr key={o.id} className="border-b border-line/60 transition-colors last:border-b-0 hover:bg-ink/60">
                        <td className="px-4 py-3.5 pl-5">
                          <Link href={`/admin/orders/${o.id}`} className="font-mono text-[11px] font-bold text-bone hover:text-acid">
                            {o.orderNumber}
                          </Link>
                          <p className="mt-1 font-mono text-[9px] text-ash">
                            {o.createdAt.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-condensed text-[16px] font-semibold uppercase leading-none tracking-[0.04em] text-bone">
                            {o.customerName}
                          </p>
                          <p className="mt-1 font-mono text-[9px] text-ash">{o.district}</p>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-bone/80">{o._count.items}</td>
                        <td className="px-4 py-3.5 font-mono text-[11px] font-bold text-bone">{formatNPR(o.totalPaisa)}</td>
                        <td className="px-4 py-3.5">
                          <p className="font-mono text-[10px] text-bone/80">{PAYMENT_METHOD_COPY[o.paymentMethod] || o.paymentMethod}</p>
                          <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-ash">{o.paymentStatus}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={o.status} />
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
              </div>
            )}
          </div>
        </section>

        {/* Right column */}
        <div className="space-y-6 xl:col-span-4">
          {/* Low stock */}
          <section className="border border-line bg-coal">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#ffb37a]">Inventory watch</p>
                <h2 className="mt-1 font-display text-[26px] uppercase leading-none text-bone">Low stock</h2>
              </div>
              <Link
                href="/admin/inventory"
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-acid hover:text-bone"
              >
                Manage <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {lowStock.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="font-condensed text-[18px] font-bold uppercase tracking-[0.06em] text-bone">
                  Everything&apos;s stocked.
                </p>
                <p className="mt-1.5 text-sm text-ash">No variants are at or below their threshold.</p>
              </div>
            ) : (
              <ul className="divide-y divide-line/60">
                {lowStock.slice(0, 7).map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <Link
                        href={`/admin/products/${i.variant.productId}`}
                        className="block truncate font-condensed text-[16px] font-semibold uppercase leading-none tracking-[0.04em] text-bone hover:text-acid"
                      >
                        {i.variant.product.name}
                      </Link>
                      <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-[0.08em] text-ash">
                        {i.variant.label} · {i.variant.sku}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 border px-2 py-1 font-mono text-[9px] font-bold ${
                        i.quantity === 0
                          ? "border-[#ff8f7a]/50 bg-[#ff8f7a]/10 text-[#ff8f7a]"
                          : "border-[#ffb37a]/40 bg-[#ffb37a]/10 text-[#ffb37a]"
                      }`}
                    >
                      {i.quantity === 0 ? "OUT" : `${i.quantity} left`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {lowStock.length > 7 && (
              <div className="border-t border-line px-5 py-3">
                <Link href="/admin/products" className="font-mono text-[10px] uppercase tracking-[0.14em] text-acid hover:text-bone">
                  View all products →
                </Link>
              </div>
            )}
          </section>

          {/* Payment configuration */}
          <section className="border border-line bg-coal">
            <div className="border-b border-line px-5 py-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-acid">Checkout config</p>
              <h2 className="mt-1 font-display text-[26px] uppercase leading-none text-bone">Payment methods</h2>
            </div>
            <ul className="divide-y divide-line/60">
              {methods.map((m) => (
                <li key={m.id} className="flex items-start gap-3 px-5 py-3">
                  <span
                    className={`mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full ${
                      m.enabled ? "bg-acid" : "bg-ash/40"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`font-condensed text-[16px] font-semibold uppercase leading-none tracking-[0.05em] ${m.enabled ? "text-bone" : "text-ash"}`}>
                        {m.label}
                      </p>
                      <span
                        className={`shrink-0 font-mono text-[8px] font-bold uppercase tracking-[0.12em] ${
                          m.enabled ? "text-acid" : "text-ash/70"
                        }`}
                      >
                        {m.enabled ? "Enabled" : "Off"}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-ash/80">
                      {m.enabled ? m.description : m.reason || "Disabled via environment."}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="border-t border-line px-5 py-3 font-mono text-[9px] uppercase leading-relaxed tracking-[0.08em] text-ash/65">
              Configure via .env — eSewa &amp; Khalti require real gateway integrations before enabling.
            </p>
          </section>

          {/* Quick actions */}
          <section className="border border-line bg-coal p-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-acid">Shortcuts</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                { label: "Add product", href: "/admin/products/new", icon: PackagePlus },
                { label: "Inventory", href: "/admin/inventory", icon: Boxes },
                { label: "Products", href: "/admin/products", icon: Package },
                { label: "Categories", href: "/admin/categories", icon: FolderKanban },
                { label: "Orders", href: "/admin/orders", icon: ShoppingBag }
              ].map((a) => (
                <Link
                  key={a.href + a.label}
                  href={a.href}
                  className="flex items-center gap-2 border border-line px-3 py-3 font-condensed text-[15px] font-semibold uppercase tracking-[0.06em] text-bone/80 transition-colors hover:border-acid hover:text-acid"
                >
                  <a.icon className="h-3.5 w-3.5" /> {a.label}
                </Link>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-ash">
              <span>{activeProducts} active products</span>
              <span>{totalCategories} categories</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
