import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { MarqueeBand } from "@/components/home/marquee-band";
import { CategoryPanels } from "@/components/home/category-panels";
import { FeaturedProducts } from "@/components/home/featured-products";
import { Manifesto } from "@/components/home/manifesto";
import { WildShowcase } from "@/components/home/wild-showcase";
import { BandPosters, sortBandPosters } from "@/components/home/band-posters";
import { getAllActiveProducts, getFeaturedProducts, orderFeaturedForHome } from "@/lib/products";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "StickyNepal — Underground Art & Experimental Merch" },
  description:
    "Unofficial fan-made band stickers, original die-cut vinyl, hard-enamel badges, heavyweight streetwear, archival posters, band posters, café wall murals and laptop wraps. Independent art made to stick, from Kathmandu, Nepal. Stick it. Wear it. Live it.",
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    images: [{ url: "/og/home.png", width: 1200, height: 630, alt: "StickyNepal — Stick It. Wear It. Live It." }]
  }
};

export default async function HomePage() {
  const [featuredRaw, allProducts] = await Promise.all([getFeaturedProducts(), getAllActiveProducts()]);
  const featured = orderFeaturedForHome(featuredRaw);
  const bandPosters = sortBandPosters(allProducts.filter((p) => p.category.slug === "band-posters"));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE.url}/#organization`,
        name: "StickyNepal",
        url: SITE.url,
        logo: `${SITE.url}/icon.png`,
        slogan: "STICK IT. WEAR IT. LIVE IT.",
        description: SITE.description,
        address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
        sameAs: [SITE.instagram, SITE.tiktok, SITE.facebook]
      },
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        url: SITE.url,
        name: "StickyNepal",
        publisher: { "@id": `${SITE.url}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE.url}/shop?q={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      }
    ]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <MarqueeBand />
      <CategoryPanels />
      <FeaturedProducts products={featured} productCount={allProducts.length} />
      <Manifesto />
      <BandPosters products={bandPosters} />
      <WildShowcase />
    </>
  );
}
