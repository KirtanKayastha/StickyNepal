import type { Metadata } from "next";
import { ShopClient } from "@/components/shop/shop-client";
import { getAllActiveProducts, getCategories } from "@/lib/products";
import { CATEGORY_COPY, SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const cat = typeof sp.category === "string" ? sp.category : "";
  const copy = cat ? CATEGORY_COPY[cat] : undefined;
  const title = copy ? `${copy.name} — Shop the Collection` : "The Collection — Band Stickers, Badges, Merch & Posters";
  const description = copy
    ? `${copy.blurb} Shop ${copy.name.toLowerCase()} from StickyNepal — independent art made in Kathmandu, Nepal.`
    : "Shop StickyNepal: unofficial fan-made band stickers, original die-cut vinyl, hard-enamel badges, heavyweight streetwear, archival posters, band posters, wall murals and laptop wraps. Independent art made in Kathmandu, Nepal.";
  return {
    title,
    description,
    alternates: { canonical: cat ? `/shop?category=${cat}` : "/shop" },
    openGraph: {
      title: `${title} — StickyNepal`,
      description,
      url: cat ? `/shop?category=${cat}` : "/shop",
      images: [{ url: "/og/shop.png", width: 1200, height: 630, alt: "StickyNepal — The Collection" }]
    }
  };
}

export default async function ShopPage() {
  const [products, categories] = await Promise.all([getAllActiveProducts(), getCategories()]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "The Collection — StickyNepal",
    description: "Band stickers, stickers, badges, merch, posters, band posters and wall murals by StickyNepal.",
    url: `${SITE.url}/shop`,
    isPartOf: { "@type": "WebSite", name: "StickyNepal", url: SITE.url },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.slice(0, 12).map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE.url}/product/${p.slug}`,
        name: p.name
      }))
    }
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ShopClient products={products} categories={categories} />
    </>
  );
}
