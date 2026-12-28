import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ArtImage } from "@/components/art-image";
import { productCutout } from "@/lib/cutouts";
import { formatPriceRange } from "@/lib/money";
import type { ProductDTO } from "@/lib/types";
import styles from "./sections.module.css";

const ORIGINAL_PICKS = ["chaos-club", "total-chaos", "lost-in-space"];

export function selectFeatured(products: ProductDTO[]) {
  const prism = products.find((p) => p.slug === "pink-floyd-prism-sticker" && p.isFeatured);
  const ranked = products.filter((p) => p.isFeatured && p.inStock && !p.priceTba && p !== prism).sort((a, b) => {
    const rank = (p: ProductDTO) => {
      const index = ORIGINAL_PICKS.indexOf(p.slug);
      return index < 0 ? ORIGINAL_PICKS.length : index;
    };
    return rank(a) - rank(b);
  });
  const lead = ranked.slice(0, prism ? 3 : 4);
  return [
    ...lead,
    ...(prism ? [prism] : []),
    ...ranked.filter((p) => !lead.includes(p) && p !== prism),
    ...products.filter((p) => p.isFeatured && p !== prism && !ranked.includes(p))
  ].slice(0, 4);
}

export function FeaturedProducts({ products }: { products: ProductDTO[] }) {
  const picks = selectFeatured(products);
  if (!picks.length) return null;

  return (
    <section id="fresh" aria-labelledby="fresh-heading" className={styles.fresh}>
      <div className="container-x">
        <header className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionLabel}>From the shop</p>
            <h2 id="fresh-heading" className={styles.sectionTitle}>Fresh off the press.</h2>
          </div>
          <Link href="/shop" className={styles.textLink}>Shop all pieces <ArrowUpRight size={18} aria-hidden="true" /></Link>
        </header>
        <ul className={styles.featuredGrid}>
          {picks.map((product) => {
            const cutout = productCutout(product);
            return (
              <li key={product.id} className={styles.tile}>
                <Link href={`/product/${product.slug}`} className={styles.tileLink} aria-label={`View ${product.name}`}>
                  <div className={styles.tileImage} data-cutout={Boolean(cutout) || undefined}>
                    <ArtImage
                      src={cutout?.url ?? product.images[0]?.url ?? ""}
                      alt=""
                      fill
                      sizes="(max-width: 639px) 44vw, (max-width: 1023px) 42vw, (max-width: 1679px) 21vw, 385px"
                      className={styles.tileArt}
                    />
                  </div>
                  <div className={styles.tileCaption}>
                    <p className={styles.tileLabel}>{product.category.name}</p>
                    <h3>{product.name}</h3>
                    <p className={styles.tilePrice}>
                      {formatPriceRange(product.minPricePaisa, product.maxPricePaisa)}
                      {!product.priceTba && !product.inStock && <span className={styles.tileAvailability}> · Sold out</span>}
                    </p>
                    <ArrowUpRight size={17} className={styles.tileArrow} aria-hidden="true" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
