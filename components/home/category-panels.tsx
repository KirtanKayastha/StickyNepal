import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ArtImage } from "@/components/art-image";
import { CATEGORY_SLUGS } from "@/lib/constants";
import { productCutout } from "@/lib/cutouts";
import type { CategoryDTO, ProductDTO } from "@/lib/types";
import styles from "./sections.module.css";

const TITLES: Record<string, string> = {
  stickers: "Original stickers",
  posters: "Art posters",
  wallpapers: "Wall murals"
};

function categoryLink(slug: string) {
  return slug === "wallpapers" ? "/wallpapers" : `/shop?category=${encodeURIComponent(slug)}`;
}

function sortCategory(a: CategoryDTO, b: CategoryDTO) {
  const rank = (slug: string) => {
    const order = CATEGORY_SLUGS.findIndex((known) => known === slug);
    return order < 0 ? CATEGORY_SLUGS.length : order;
  };
  return rank(a.slug) - rank(b.slug) || a.sortOrder - b.sortOrder || a.name.localeCompare(b.name);
}

export function CategoryPanels({ products }: { products: ProductDTO[] }) {
  const groups = new Map<string, { category: CategoryDTO; products: ProductDTO[] }>();
  for (const product of products) {
    const group = groups.get(product.category.slug);
    if (group) group.products.push(product);
    else groups.set(product.category.slug, { category: product.category, products: [product] });
  }
  const band = groups.get("band-stickers");
  const series = band?.products ?? [];
  const spotlight = ["pink-floyd-prism-sticker", "pink-floyd-wall-sticker"]
    .map((slug) => series.find((product) => product.slug === slug))
    .flatMap((product) => {
      const art = product && productCutout(product);
      return art ? [art] : [];
    });
  const fallback = series.find((product) => product.images[0]?.url)?.images[0];
  const categories = [...groups.values()].filter((group) => group !== band).sort((a, b) => sortCategory(a.category, b.category));

  if (!groups.size) return null;

  return (
    <section id="categories" aria-labelledby="categories-heading" className={styles.categories}>
      <div className="container-x">
        <header className={styles.sectionHeader}>
          <div>
            <p className={styles.sectionLabel}>Shop by category</p>
            <h2 id="categories-heading" className={styles.sectionTitle}>Pick your medium.</h2>
          </div>
        </header>
        <div className={styles.categoryGrid} data-spotlight={Boolean(band) || undefined}>
          {band && (
            <Link href={categoryLink(band.category.slug)} className={styles.spotlight}>
              <div className={styles.spotlightMeta}>
                <span className={styles.sectionLabel}>Unofficial fan-made tributes</span>
                <ArrowUpRight size={21} aria-hidden="true" />
              </div>
              {(spotlight.length > 0 || fallback) && (
                <div className={styles.spotlightArt} aria-hidden="true">
                  {spotlight.length ? spotlight.map((art) => (
                    <ArtImage
                      key={art.url}
                      src={art.url}
                      alt=""
                      fill
                      sizes="(max-width: 760px) 38vw, 18vw"
                      className={styles.spotlightSticker}
                    />
                  )) : fallback && (
                    <ArtImage
                      src={fallback.url}
                      alt=""
                      fill
                      sizes="(max-width: 760px) 65vw, 28vw"
                      className={styles.spotlightFallback}
                    />
                  )}
                </div>
              )}
              <div className={styles.spotlightName}>
                <h3>{band.category.name}</h3>
                <span>{series.length} {series.length === 1 ? "design" : "designs"}</span>
              </div>
            </Link>
          )}
          {categories.length > 0 && (
            <ul className={styles.categoryList}>
              {categories.map(({ category, products: items }) => (
                <li key={category.id}>
                  <Link href={categoryLink(category.slug)}>
                    <span className={styles.categoryName}>{TITLES[category.slug] ?? category.name}</span>
                    <span className={styles.categoryCount}>{items.length} <span>{items.length === 1 ? "piece" : "pieces"}</span></span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
