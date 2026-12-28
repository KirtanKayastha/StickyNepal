import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { OrdersTable, type AdminOrderRow } from "@/components/admin/orders-table";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Orders — Admin" };

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { items: true } } }
  });

  const rows: AdminOrderRow[] = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    phone: o.phone,
    email: o.email,
    district: o.district,
    province: o.province,
    totalPaisa: o.totalPaisa,
    itemCount: o._count.items,
    status: o.status,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    createdAt: o.createdAt.toISOString()
  }));

  return <OrdersTable initialOrders={rows} />;
}
