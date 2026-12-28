"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, Plus, X } from "lucide-react";
import { ArtImage } from "./art-image";
import { useStore } from "./store-provider";
import { productCutout } from "@/lib/cutouts";
import { formatNPR, formatPriceRange } from "@/lib/money";
import { usesContainFit } from "@/lib/product-display";
import type { ProductDTO } from "@/lib/types";
import styles from "./product-card.module.css";

export function ProductCard({
  product,
  priority = false,
  sizes = "(max-width: 639px) 44vw, (max-width: 767px) 43vw, (max-width: 1023px) 29vw, (max-width: 1679px) calc((89vw - 240px) / 3), 418px"
}: {
  product: ProductDTO;
  priority?: boolean;
  sizes?: string;
}) {
  const { addItem, cartMutating } = useStore();
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [variantId, setVariantId] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const defaultVariant =
    product.variants.find((v) => v.isDefault && v.inStock) ??
    product.variants.find((v) => v.inStock) ??
    product.variants[0];
  const variant = product.variants.find((v) => v.id === variantId && v.inStock) ?? defaultVariant;
  const multiple = product.variants.length > 1;
  const priceTba = product.priceTba || product.minPricePaisa == null;
  const purchasable = !priceTba && Boolean(variant?.inStock);
  const price = formatPriceRange(product.minPricePaisa, product.maxPricePaisa);
  const compareAt =
    !priceTba && product.compareAtPricePaisa != null && product.minPricePaisa != null && product.compareAtPricePaisa > product.minPricePaisa
      ? formatNPR(product.compareAtPricePaisa)
      : null;
  const href = `/product/${product.slug}`;
  const cutout = productCutout(product);
  const alternate = product.images[1];
  const label = product.isNew ? "New" : product.isBestSeller ? "Best seller" : null;
  const panelId = `quick-options-${product.id}`;

  useEffect(() => {
    const panel = dialog.current;
    if (!open || !panel) return;
    panel.showModal();
    return () => {
      panel.close();
      trigger.current?.focus({ preventScroll: true });
    };
  }, [open]);

  async function quickAdd() {
    if (!purchasable || !variant || adding || cartMutating) return;
    setError("");
    setAdding(true);
    try {
      const result = await addItem(product.id, variant.id, 1);
      if (result.ok) {
        setOpen(false);
      } else if (multiple) {
        setError(result.error || "Couldn't add this option. Please try again.");
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <article className={styles.card}>
      <Link href={href} aria-label={`View ${product.name}`} className={styles.imageLink}
        data-category={product.category.slug}
        data-cutout={cutout ? "" : undefined}
        data-contain={usesContainFit(product) ? "" : undefined}
        data-alternate={alternate ? "" : undefined}
      >
        <ArtImage
          src={cutout?.url ?? product.images[0]?.url ?? ""}
          alt=""
          fill
          priority={priority}
          sizes={sizes}
          className={styles.primary}
        />
        {alternate && (
          <ArtImage src={alternate.url} alt="" fill sizes={sizes} className={styles.alternate} />
        )}
        {label && <span className={styles.label}>{label}</span>}
      </Link>
      <div className={styles.caption}>
        <p className={styles.category}>{product.category.name}</p>
        <h3><Link href={href}>{product.name}</Link></h3>
        <div className={styles.priceRow}>
          <span>{priceTba ? "Price TBA" : price}</span>
          {compareAt && <del>{compareAt}</del>}
          {!priceTba && !product.inStock && <span className={styles.status}>Sold out</span>}
          {!priceTba && product.inStock && product.variants.filter((v) => v.inStock).every((v) => v.lowStock) && (
            <span className={styles.status}>Low stock</span>
          )}
        </div>
        {purchasable ? (
          <button
            ref={trigger}
            type="button"
            onClick={() => {
              if (!multiple) return void quickAdd();
              setError("");
              setOpen(true);
            }}
            disabled={adding || cartMutating}
            aria-label={multiple ? `Choose options to add ${product.name} to bag` : `Quick add ${product.name} to bag`}
            aria-expanded={multiple ? open : undefined}
            aria-haspopup={multiple ? "dialog" : undefined}
            aria-controls={multiple && open ? panelId : undefined}
            className={styles.action}
          >
            {adding ? <Loader2 size={17} className="motion-safe:animate-spin" /> : open ? <X size={17} /> : <Plus size={17} />}
          </button>
        ) : (
          <ArrowUpRight size={15} className={styles.arrow} aria-hidden="true" />
        )}
      </div>
      {multiple && purchasable && open && (
        <dialog
          ref={dialog}
          className={styles.options}
          id={panelId}
          aria-labelledby={`${panelId}-title`}
          onCancel={(e) => { e.preventDefault(); setOpen(false); }}
          onClick={(e) => {
            if (e.target !== e.currentTarget) return;
            const rect = e.currentTarget.getBoundingClientRect();
            if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) setOpen(false);
          }}
        >
          <header>
            <h4 id={`${panelId}-title`}>{product.name}</h4>
            <button type="button" aria-label="Close options" onClick={() => setOpen(false)}><X size={18} aria-hidden="true" /></button>
          </header>
          <label htmlFor={`quick-${product.id}`}>Choose an option</label>
          <select
            id={`quick-${product.id}`}
            value={variant?.id}
            onChange={(e) => {
              setVariantId(e.target.value);
              setError("");
            }}
          >
            {product.variants.map((v) => (
              <option key={v.id} value={v.id} disabled={!v.inStock}>
                {v.label}{!v.inStock ? " · Sold out" : v.pricePaisa != null ? ` · ${formatNPR(v.pricePaisa)}` : ""}
              </option>
            ))}
          </select>
          <p aria-live="polite">{variant?.label} <strong>{variant?.pricePaisa != null && formatNPR(variant.pricePaisa)}</strong></p>
          {error && <p role="alert" className={styles.error}>{error}</p>}
          <button className={styles.add} type="button" onClick={quickAdd} disabled={adding || cartMutating}>
            {adding ? "Adding…" : "Add to bag"}
          </button>
        </dialog>
      )}
    </article>
  );
}
