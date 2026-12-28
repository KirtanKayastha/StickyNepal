import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight, Sparkles } from "lucide-react";
import { getProductBySlug, getRelatedProducts, toSearchDTO } from "@/lib/products";
import { formatNPR } from "@/lib/money";
import { SITE, SIZE_GUIDE } from "@/lib/constants";
import { getDurability, usesContainFit } from "@/lib/product-display";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchase } from "@/components/product/product-purchase";
import { DurabilityStrip } from "@/components/product/durability-strip";
import { RecentlyViewedTracker } from "@/components/product/recently-viewed";
import { ProductCard } from "@/components/product-card";
import { Reveal, LinesReveal } from "@/components/reveal";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const title = `${product.name} — ${product.category.name}`;
  const image = product.images[0]?.url?.startsWith("http")
    ? product.images[0].url
    : `${SITE.url}${product.images[0]?.url ?? "/og/home.png"}`;
  return {
    title,
    description: product.shortDescription,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${product.name} — StickyNepal`,
      description: product.shortDescription,
      url: `/product/${product.slug}`,
      images: [{ url: image, alt: product.name }]
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — StickyNepal`,
      description: product.shortDescription,
      images: [image]
    }
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 4);

  const flyClass =
    product.category.slug === "band-stickers" ||
    product.category.slug === "stickers" ||
    product.category.slug === "badges"
      ? "aspect-square"
      : product.category.slug === "merch"
        ? "aspect-[5/6]"
        : product.category.slug === "posters"
          ? "aspect-[5/7]"
          : product.category.slug === "band-posters"
            ? "aspect-[4/5]"
            : "aspect-[4/5]";

  const badges: string[] = [];
  if (product.isNew) badges.push("New");
  if (product.isBestSeller) badges.push("Best Seller");

  const paragraphs = product.description.split(/\n\n+/).filter(Boolean);
  const specEntries = Object.entries(product.specs);
  const durability = getDurability(product);
  const isMerch = product.category.slug === "merch";
  const sizeRows = product.slug.includes("hoodie") ? SIZE_GUIDE.hoodies : SIZE_GUIDE.tees;
  const showSizeGuide = isMerch && product.variants.some((v) => v.option2);

  const abs = (u: string) => (u.startsWith("http") ? u : `${SITE.url}${u}`);
  // Only advertise an offer in structured data when a real selling price exists.
  const priced = product.variants
    .map((v) => v.pricePaisa)
    .filter((p): p is number => p != null);
  const priceTba = product.priceTba || priced.length === 0;
  const lowPrice = priced.length ? Math.min(...priced) / 100 : null;
  const highPrice = priced.length ? Math.max(...priced) / 100 : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${SITE.url}/product/${product.slug}#product`,
        name: product.name,
        description: product.shortDescription,
        sku: product.sku,
        image: product.images.map((i) => abs(i.url)),
        brand: { "@type": "Brand", name: "StickyNepal" },
        category: product.category.name,
        offers:
          priceTba || lowPrice == null || highPrice == null
            ? undefined
            : {
                "@type": "AggregateOffer",
                url: `${SITE.url}/product/${product.slug}`,
                priceCurrency: "NPR",
                lowPrice: lowPrice.toFixed(2),
                highPrice: highPrice.toFixed(2),
                offerCount: product.variants.filter((v) => v.inStock).length || 1,
                availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
                seller: { "@type": "Organization", name: "StickyNepal" }
              }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE.url}/shop` },
          {
            "@type": "ListItem",
            position: 3,
            name: product.category.name,
            item: `${SITE.url}/shop?category=${product.category.slug}`
          },
          { "@type": "ListItem", position: 4, name: product.name, item: `${SITE.url}/product/${product.slug}` }
        ]
      }
    ]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <RecentlyViewedTracker item={toSearchDTO(product)} />

      <div className="relative overflow-hidden bg-ink">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -left-32 top-40 h-[420px] w-[420px] rounded-full bg-violet-deep/25 blur-[110px]" />

        <div className="container-x relative">
          {/* breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 py-5 font-mono text-[10px] uppercase tracking-[0.18em] text-ash"
          >
            <Link href="/" className="transition-colors hover:text-acid">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/shop" className="transition-colors hover:text-acid">
              Shop
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link href={`/shop?category=${product.category.slug}`} className="transition-colors hover:text-acid">
              {product.category.name}
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-bone/80">{product.name}</span>
          </nav>

          {/* main */}
          <div className="grid gap-10 pb-16 pt-2 lg:grid-cols-12 lg:gap-12 xl:gap-16">
            <div className="lg:col-span-7">
              <ProductGallery
                images={product.images.map((i) => ({ url: i.url, alt: i.alt }))}
                name={product.name}
                aspectClass={flyClass}
                badges={badges}
                fit={usesContainFit(product) ? "contain" : "cover"}
              />
            </div>

            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ash">
                <span className="text-acid">✦</span>
                <Link href={`/shop?category=${product.category.slug}`} className="transition-colors hover:text-acid">
                  {product.category.name}
                </Link>
                <span className="text-line">/</span>
                <span>{product.sku}</span>
              </div>
              <h1 className="mt-3 font-display text-[clamp(2.9rem,5.2vw,4.9rem)] uppercase leading-[0.86] tracking-[0.01em] text-bone">
                {product.name}
              </h1>
              <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ash sm:text-[17px]">
                {product.shortDescription}
              </p>

              {!priceTba &&
                product.compareAtPricePaisa != null &&
                product.pricePaisa != null &&
                product.compareAtPricePaisa > product.pricePaisa && (
                  <p className="mt-3 inline-flex items-center gap-2 bg-violet/25 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-bone">
                    <Sparkles className="h-3 w-3 text-acid" /> Save{" "}
                    {formatNPR(product.compareAtPricePaisa - product.pricePaisa)}
                  </p>
                )}

              <ProductPurchase product={product} />

              {durability && <DurabilityStrip info={durability} />}
            </div>
          </div>
        </div>
      </div>

      {/* Details */}
      <section aria-labelledby="details-heading" className="relative border-t border-line bg-[#0B0B0B] py-16 sm:py-20 lg:py-24">
        <div className="container-x">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="eyebrow mb-5 flex items-center gap-2">
                <span className="h-1.5 w-6 bg-violet" /> The story / Full picture
              </p>
              <h2
                id="details-heading"
                className="font-display text-[clamp(2.6rem,5.4vw,5rem)] uppercase leading-[0.88] text-bone"
              >
                Made with intent.
              </h2>
              <div className="mt-7 max-w-2xl space-y-5 text-[16px] leading-[1.8] text-bone/80">
                {paragraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {product.careInfo && (
                <div className="mt-8 max-w-2xl border border-line bg-coal p-5 sm:p-6">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-acid">
                    Care instructions
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-bone/75">{product.careInfo}</p>
                </div>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/shipping" className="btn-outline !py-3.5 !text-[14px]">
                  Shipping &amp; delivery details <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/faqs" className="btn-outline !py-3.5 !text-[14px]">
                  Read FAQs
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-line bg-coal">
                <div className="border-b border-line px-5 py-4 sm:px-6">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-bone">
                    Specifications
                  </p>
                </div>
                <dl className="divide-y divide-line/70 px-5 sm:px-6">
                  {specEntries.map(([key, value]) => (
                    <div key={key} className="grid grid-cols-[110px_1fr] gap-4 py-3.5 sm:grid-cols-[140px_1fr]">
                      <dt className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-ash">
                        {key}
                      </dt>
                      <dd className="text-sm leading-relaxed text-bone/90">{value}</dd>
                    </div>
                  ))}
                  <div className="grid grid-cols-[110px_1fr] gap-4 py-3.5 sm:grid-cols-[140px_1fr]">
                    <dt className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-ash">
                      Availability
                    </dt>
                    <dd className="text-sm leading-relaxed text-bone/90">
                      {product.inStock ? "In stock — ships while supplies last" : "Currently sold out"}
                    </dd>
                  </div>
                </dl>
              </div>

              {product.shippingInfo && (
                <div className="mt-4 border border-line bg-coal p-5 sm:p-6">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-acid">
                    Shipping &amp; dispatch
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-bone/75">{product.shippingInfo}</p>
                </div>
              )}

              {showSizeGuide && (
                <div id="size-guide" className="mt-4 scroll-mt-28 border border-line bg-coal p-5 sm:p-6">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-acid">
                    Size guide — garment measurements
                  </p>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b border-line">
                          <th className="py-2.5 pr-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ash">
                            Size
                          </th>
                          <th className="py-2.5 pr-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ash">
                            Chest (in)
                          </th>
                          <th className="py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ash">
                            Length (in)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {sizeRows.map((row) => (
                          <tr key={row.size} className="border-b border-line/60 last:border-b-0">
                            <td className="py-2.5 pr-4 font-condensed text-[17px] font-bold uppercase text-bone">
                              {row.size}
                            </td>
                            <td className="py-2.5 pr-4 font-mono text-[12px] text-bone/80">{row.chest}</td>
                            <td className="py-2.5 font-mono text-[12px] text-bone/80">{row.length}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-3 text-[12px] leading-relaxed text-ash">
                    Measurements are taken flat with a tolerance of ±1.5 cm. For an oversized look on tees, take your
                    usual size; size down for a closer fit.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="border-t border-line bg-ink py-16 sm:py-20 lg:py-24">
          <div className="container-x">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow mb-4 flex items-center gap-2">
                  <span className="h-1.5 w-6 bg-acid" /> More from the stash
                </p>
                <LinesReveal
                  as="h2"
                  id="related-heading"
                  lines={[
                    <span key="l1" className="block">KEEP STICKING<span className="text-acid">.</span></span>
                  ]}
                  className="font-display text-[clamp(2.8rem,6vw,5.2rem)] uppercase leading-[0.88] text-bone"
                />
              </div>
              <Link
                href={`/shop?category=${product.category.slug}`}
                className="group inline-flex items-center gap-2 font-condensed text-[15px] font-bold uppercase tracking-[0.18em] text-bone/80 transition-colors hover:text-acid"
              >
                Shop all {product.category.name.toLowerCase()}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 md:grid-cols-4">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={0.05 * i} y={26}>
                  <ProductCard product={p} sizes="(max-width: 640px) 50vw, 25vw" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
