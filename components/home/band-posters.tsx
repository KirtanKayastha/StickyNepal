import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ArtImage } from "@/components/art-image";
import { formatPriceRange } from "@/lib/money";
import { SITE } from "@/lib/constants";
import type { ProductDTO } from "@/lib/types";
import styles from "./sections.module.css";

const BAND_POSTER_ORDER = [
  "pink-floyd-dark-collage",
  "pink-floyd-fantastic",
  "pink-floyd-psychedelic",
  "pink-floyd-zine-wall",
  "pink-floyd-street"
];

function sortBandPosters(products: ProductDTO[]) {
  const rank = (p: ProductDTO) => {
    const index = BAND_POSTER_ORDER.indexOf(p.slug);
    return index === -1 ? BAND_POSTER_ORDER.length : index;
  };
  return [...products].sort((a, b) => rank(a) - rank(b));
}

export function BandPosters({ products }: { products: ProductDTO[] }) {
  if (products.length === 0) return null;
  const posters = sortBandPosters(products).slice(0, 5);

  return (
    <section id="band-posters" aria-labelledby="band-posters-heading" className={styles.posters}>
      <div className="container-x">
        <header className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionLabel}>For the wall</p>
            <h2 id="band-posters-heading" className={styles.sectionTitle}>Band posters.</h2>
            <p className={styles.sectionDescription}>Unofficial fan-made prints, made to order in small runs.</p>
          </div>
          <Link href="/shop?category=band-posters" className={styles.textLink}>
            Browse band posters <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </header>
        <ul className={styles.posterGrid}>
          {posters.map((product) => (
            <li key={product.id} className={styles.tile}>
              <Link href={`/product/${product.slug}`} className={styles.tileLink} aria-label={`View ${product.name}`}>
                <div className={styles.posterImage}>
                  <ArtImage
                    src={product.images[0]?.url ?? ""}
                    alt=""
                    fill
                    sizes="(max-width: 639px) 44vw, (max-width: 1023px) 29vw, (max-width: 1679px) 17vw, 290px"
                    className={styles.tileArt}
                  />
                </div>
                <div className={styles.tileCaption}>
                  <h3>{product.name}</h3>
                  <p className={styles.tilePrice}>{formatPriceRange(product.minPricePaisa, product.maxPricePaisa)}</p>
                  <ArrowUpRight size={17} className={styles.tileArrow} aria-hidden="true" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <p className={styles.disclosure}>
          These prints are independent fan tributes. We have no affiliation with the featured bands. For rights and credits, <a href={`mailto:${SITE.email}`}>email us</a>.
        </p>
      </div>
    </section>
  );
}
