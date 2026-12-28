import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { ArtImage } from "@/components/art-image";
import { productCutout, type Cutout } from "@/lib/cutouts";
import { formatPriceRange } from "@/lib/money";
import type { ProductDTO } from "@/lib/types";
import { StickerPeel } from "./sticker-peel";
import styles from "./hero.module.css";

type HeroItem = { product: ProductDTO; cutout: Cutout | null };

function pickArtwork(products: ProductDTO[]) {
  const withArtwork = products.filter((p) => Boolean(p.images[0]?.url));
  const originals = withArtwork.filter((p) => p.category.slug === "stickers");
  const main = originals.find((p) => p.slug === "third-eye")
    ?? originals.find((p) => p.inStock && !p.priceTba)
    ?? originals[0]
    ?? withArtwork[0];
  if (!main) return [];

  const items: HeroItem[] = [{ product: main, cutout: productCutout(main) }];
  if (items[0].cutout) {
    for (const slug of ["stay-weird", "mind-control", "lost-in-space"]) {
      if (items.length >= 3) break;
      const product = originals.find((p) => p.slug === slug && p.id !== main.id);
      const cutout = product && productCutout(product);
      if (product && cutout) items.push({ product, cutout });
    }
  }
  return items;
}

function Artwork({ items }: { items: HeroItem[] }) {
  const { product, cutout } = items[0];
  const showCompanions = items.length > 1;
  const href = `/product/${product.slug}`;
  return (
    <figure className={styles.figure}>
      {cutout ? (
        <StickerPeel
          key={cutout.url}
          cutout={cutout}
          name={product.name}
          canPeel={product.category.slug === "stickers"}
          hasCompanions={showCompanions}
        >
          {items.slice(1).map(({ product: extra, cutout: art }, index) => art && (
            <div className={index === 0 ? styles.leftSticker : styles.rightSticker} key={extra.id}>
              <ArtImage
                src={art.url}
                alt=""
                width={art.width}
                height={art.height}
                sizes="(max-width: 760px) 36vw, 19vw"
                className={styles.companionImage}
              />
            </div>
          ))}
        </StickerPeel>
      ) : (
        <Link href={href} className={styles.singleArt} aria-label={`View ${product.name}`}>
          <ArtImage
            src={product.images[0].url}
            alt={product.images[0].alt || product.name}
            fill
            sizes="(max-width: 760px) 90vw, 47vw"
            className="object-contain"
            priority
          />
        </Link>
      )}
      <figcaption className={styles.caption}>
        <div>
          <span className={styles.captionLabel}>In the stack</span>
          <Link href={href} className={styles.productLink}>{product.name} <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
        <span className={styles.price}>{formatPriceRange(product.minPricePaisa, product.maxPricePaisa)}</span>
      </figcaption>
    </figure>
  );
}

export function Hero({ products }: { products: ProductDTO[] }) {
  const items = pickArtwork(products);
  return (
    <section aria-labelledby="hero-heading" className={styles.hero}>
      <div className={`container-x ${styles.wrap}`}>
        <div className={styles.copy}>
          <p className={styles.kicker}><span aria-hidden="true" /> Independent art &amp; merch <span className={styles.location}>/ Kathmandu, NP</span></p>
          <h1 id="hero-heading" className={styles.title}>
            <span>MAKE</span>{" "}
            <span>YOUR WORLD</span>{" "}
            <em>STICK.</em>
          </h1>
          <p className={styles.description}>
            Stickers, pin badges and prints for the things you carry, wear and live with.
          </p>
          <div className={styles.actions}>
            <Link href="/shop" className={styles.shop}>
              Shop the collection <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
            <a href="#categories" className={styles.browse}>
              <span><span className={styles.browsePrefix}>Browse </span>categories</span> <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        {items.length > 0 && <Artwork items={items} />}
      </div>
    </section>
  );
}
