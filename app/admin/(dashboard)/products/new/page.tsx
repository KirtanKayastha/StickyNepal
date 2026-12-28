import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { ProductForm, type ProductFormInitial } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Add product — Admin" };

const DEFAULT_SHIPPING =
  "Dispatched from Kathmandu within 2–4 working days. Delivery across Nepal usually takes 1–3 days inside the valley and 3–7 days outside. Free shipping on physical orders over Rs. 2,500.";

export default async function AdminNewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });

  const initial: ProductFormInitial = {
    name: "",
    slug: "",
    sku: "",
    categoryId: categories[0]?.id ?? "",
    shortDescription: "",
    description: "",
    priceRupees: "0",
    costRupees: "",
    priceTba: false,
    compareAtPriceRupees: "",
    status: "ACTIVE",
    isFeatured: false,
    isBestSeller: false,
    isNew: true,
    specs: [{ key: "", value: "" }],
    shippingInfo: DEFAULT_SHIPPING,
    careInfo: "",
    images: [{ url: "", alt: "" }],
    variants: [
      {
        label: "Default",
        sku: "",
        option1: "Default",
        option2: "",
        priceDeltaRupees: "0",
        costRupees: "",
        stock: "0",
        lowStockThreshold: "5",
        isDefault: true
      }
    ]
  };

  return (
    <ProductForm
      initial={initial}
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
    />
  );
}
