import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { CategoryManager } from "@/components/admin/category-manager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Categories — Admin" };

export default async function AdminCategoriesPage() {
  const cats = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } }
  });

  const rows = cats.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    kicker: c.kicker,
    description: c.description,
    accent: c.accent,
    sortOrder: c.sortOrder,
    productCount: c._count.products
  }));

  return <CategoryManager initialCategories={rows} />;
}
