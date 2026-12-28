import type { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import { getProductBySlug, getRelatedProducts, toSearchDTO } from "@/lib/products";
import { SITE, SIZE_GUIDE } from "@/lib/constants";
import { getDurability } from "@/lib/product-display";
import { productCutout } from "@/lib/cutouts";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchase } from "@/components/product/product-purchase";
import { DurabilityStrip } from "@/components/product/durability-strip";
import { RecentlyViewedTracker } from "@/components/product/recently-viewed";
import { ProductCard } from "@/components/product-card";
import styles from "./product.module.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
// Metadata and the page use the same stock snapshot within this request.
const loadProduct = cache(getProductBySlug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await loadProduct(slug);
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
  const product = await loadProduct(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 4);

  const categoryHref = `/shop?category=${product.category.slug}`;
  const cutout = productCutout(product);
  const isPrint = product.category.slug === "posters" || product.category.slug === "band-posters";
  const galleryAspect = isPrint ? "aspect-[4/5]" : "aspect-square";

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
    <div className={styles.page} data-category={product.category.slug}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <RecentlyViewedTracker item={toSearchDTO(product)} />

      <div className="container-x">
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <Link href="/">Home</Link><ChevronRight size={12} aria-hidden="true" />
          <Link href="/shop">Shop</Link><ChevronRight size={12} aria-hidden="true" />
          <Link href={categoryHref}>{product.category.name}</Link><ChevronRight size={12} aria-hidden="true" />
          <span aria-current="page">{product.name}</span>
        </nav>
        <div className={styles.main}>
          <ProductGallery
            key={product.id}
            images={product.images.map((i) => ({ url: i.url, alt: i.alt }))}
            name={product.name}
            aspectClass={galleryAspect}
            cutout={cutout?.url}
          />
          <div className={styles.buying}>
            <p className={styles.eyebrow}>{product.category.name}{product.isNew ? " / New" : product.isBestSeller ? " / Best seller" : ""}</p>
            <h1>{product.name}</h1>
            <p className={styles.intro}>{product.shortDescription}</p>
            <ProductPurchase key={product.id} product={product} />
          </div>
        </div>
      </div>

      <section className={styles.details} aria-labelledby="details-heading">
        <div className={`container-x ${styles.detailsGrid}`}>
          <div className={styles.story}>
            <h2 id="details-heading">The details</h2>
            {paragraphs.map((para, i) => <p key={i}>{para}</p>)}
            {durability && <DurabilityStrip info={durability} />}
            {product.careInfo && (
              <div className={styles.note}>
                <h3>Care instructions</h3>
                <p>{product.careInfo}</p>
              </div>
            )}
          </div>

          <div className={styles.reference}>
            <div className={styles.specs}>
              <h3>Specifications</h3>
              <dl>
                {specEntries.map(([key, value]) => (
                  <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
                ))}
                <div>
                  <dt>Availability</dt>
                  <dd>{priceTba ? "Price to be announced" : product.inStock ? "In stock" : "Sold out"}</dd>
                </div>
                <div><dt>SKU</dt><dd>{product.sku}</dd></div>
              </dl>
            </div>
            {showSizeGuide && (
              <div id="size-guide" className={styles.specs}>
                <h3>Size guide</h3>
                <table>
                  <thead>
                    <tr><th>Size</th><th>Chest (in)</th><th>Length (in)</th></tr>
                  </thead>
                  <tbody>
                    {sizeRows.map(({ size, chest, length }) => (
                      <tr key={size}><th scope="row">{size}</th><td>{chest}</td><td>{length}</td></tr>
                    ))}
                  </tbody>
                </table>
                <p>Measurements are taken flat with a tolerance of ±1.5 cm.</p>
              </div>
            )}
            <div className={styles.note}>
              <h3>Shipping</h3>
              {product.shippingInfo && <p>{product.shippingInfo}</p>}
              <div className={styles.links}>
                <Link href="/shipping">Shipping details <ArrowUpRight size={15} aria-hidden="true" /></Link>
                <Link href="/faqs">FAQs <ArrowUpRight size={15} aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-heading">
          <div className="container-x">
            <div className={styles.relatedHeading}>
              <h2 id="related-heading">You might also like</h2>
              <Link href={categoryHref}>View all <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
            <div className={styles.relatedGrid}>
              {related.map((item) => (
                <ProductCard key={item.id} product={item} sizes="(max-width: 767px) 44vw, (max-width: 1679px) 22vw, 360px" />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
