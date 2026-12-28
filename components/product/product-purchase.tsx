"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Mail, Minus, Plus, ShoppingBag } from "lucide-react";
import { useStore } from "../store-provider";
import { SITE } from "@/lib/constants";
import { formatNPR, PRICE_TBA_LABEL } from "@/lib/money";
import type { ProductDTO } from "@/lib/types";
import styles from "./product-purchase.module.css";

export function ProductPurchase({ product }: { product: ProductDTO }) {
  const router = useRouter();
  const { addItem, cartMutating } = useStore();
  const priceTba = product.priceTba || product.minPricePaisa == null;
  const first =
    product.variants.find((v) => v.isDefault && (priceTba || v.inStock)) ??
    product.variants.find((v) => v.inStock) ??
    product.variants[0];
  const [variantId, setVariantId] = useState(first?.id ?? "");
  const [amount, setAmount] = useState("1");
  const [pending, setPending] = useState<"add" | "buy" | null>(null);

  const selected = product.variants.find((v) => v.id === variantId) ?? first;
  const price = selected?.pricePaisa ?? product.minPricePaisa;
  const compareAt =
    !priceTba && price != null && product.compareAtPricePaisa != null && product.pricePaisa != null
      ? product.compareAtPricePaisa + Math.max(0, price - product.pricePaisa)
      : null;
  const stock = selected?.stock ?? 0;
  const max = Math.max(1, Math.min(stock, 10));
  const quantity = Math.max(1, Math.min(max, Number(amount) || 1));
  const inStock = Boolean(selected?.inStock);
  const busy = pending != null || cartMutating;

  const isMerchGrid = product.category.slug === "merch" && product.variants.some((v) => v.option1 && v.option2);
  const colours = [...new Set(product.variants.flatMap((v) => v.option1 || []))];
  const sizes = [...new Set(product.variants.flatMap((v) => v.option2 || []))];
  const optionLabel = ["stickers", "band-stickers"].includes(product.category.slug) ? "Finish" :
    ["posters", "band-posters", "wallpapers", "badges"].includes(product.category.slug) ? "Size" : "Option";

  const tbaSubject = product.name + " (" + product.sku + ") — price enquiry";
  const tbaMessage = "Hi StickyNepal,\n\nWhat's the price of " + product.name + " (" + product.sku + ")? Please let me know when it's announced.";
  const tbaContactHref = "/contact?topic=" + encodeURIComponent("Something else") + "&subject=" + encodeURIComponent(tbaMessage);
  const tbaMailHref = "mailto:" + SITE.email + "?subject=" + encodeURIComponent(tbaSubject) + "&body=" + encodeURIComponent(tbaMessage);

  function pick(id: string) {
    setVariantId(id);
    setAmount("1");
  }

  function pickColour(colour: string) {
    const matches = product.variants.filter((v) => v.option1 === colour);
    const variant = matches.find((v) => (priceTba || v.inStock) && v.option2 === selected?.option2) ??
      matches.find((v) => priceTba || v.inStock) ?? matches[0];
    if (variant) pick(variant.id);
  }

  async function purchase(mode: "add" | "buy") {
    if (!selected || priceTba || !inStock || busy) return;
    setPending(mode);
    let navigating = false;
    try {
      const result = await addItem(product.id, selected.id, quantity, mode === "buy" ? { openDrawer: false, silent: true } : undefined);
      if (result.ok && mode === "buy") {
        router.push("/checkout");
        navigating = true;
      }
    } finally {
      if (!navigating) setPending(null);
    }
  }

  return (
    <div className={styles.purchase}>
      {!priceTba && (
        <div className={styles.priceRow}>
          <p aria-live="polite" className={styles.price}>
            {price === 0 ? "Free" : formatNPR(price ?? 0)}
            {compareAt != null && price != null && compareAt > price && <del>{formatNPR(compareAt)}</del>}
          </p>
          <p className={styles.stock} data-unavailable={!inStock ? "" : undefined}>
            {!inStock ? "Sold out" : selected?.lowStock ? "Only " + stock + " left" : "In stock"}
          </p>
        </div>
      )}

      {isMerchGrid ? (
        <div className={styles.options}>
          <fieldset>
            <legend>Colour</legend>
            <div className={styles.choices}>
              {colours.map((colour) => (
                <button key={colour} type="button" aria-pressed={selected?.option1 === colour}
                  className={styles.choice} onClick={() => pickColour(colour)}>
                  {colour}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Size</legend>
            <div className={styles.choices}>
              {sizes.map((size) => {
                const variant = product.variants.find((v) => v.option1 === selected?.option1 && v.option2 === size);
                return (
                  <button key={size} type="button" aria-pressed={selected?.option2 === size}
                    disabled={!variant || (!priceTba && !variant.inStock)} className={styles.choice}
                    onClick={() => variant && pick(variant.id)}>
                    {size}
                  </button>
                );
              })}
            </div>
            <a className={styles.textLink} href="#size-guide">Size guide</a>
          </fieldset>
        </div>
      ) : product.variants.length > 1 ? (
        <fieldset className={styles.options}>
          <legend>{optionLabel}</legend>
          <div className={styles.choices}>
            {product.variants.map((variant) => (
              <button key={variant.id} type="button" aria-pressed={selected?.id === variant.id}
                disabled={!priceTba && !variant.inStock} className={styles.choice} onClick={() => pick(variant.id)}>
                {variant.label}
                {!priceTba && variant.pricePaisa != null && <small>{formatNPR(variant.pricePaisa)}</small>}
              </button>
            ))}
          </div>
        </fieldset>
      ) : !priceTba && selected && selected.label.toLowerCase() !== "default" && (
        <p className={styles.singleOption}>{selected.label}</p>
      )}

      {priceTba ? (
        <div className={styles.enquiry} data-tba-panel="true">
          <p className={styles.price} data-price-tba="true">{PRICE_TBA_LABEL}</p>
          <p>To be announced. Ask us about this piece and we’ll let you know when pricing is ready.</p>
          <div className={styles.ctas}>
            <Link href={tbaContactHref} className={styles.primary}>
              Ask about this piece <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <a href={tbaMailHref} className={styles.secondary}><Mail size={16} aria-hidden="true" /> Email us</a>
          </div>
          <small>No payment is taken until a price is announced.</small>
        </div>
      ) : (
        <div className={styles.order}>
          <div className={styles.orderRow}>
            <div className={styles.counter}>
              <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1 || !inStock || busy}
                onClick={() => setAmount(String(quantity - 1))}><Minus size={15} aria-hidden="true" /></button>
              <label htmlFor="product-qty" className="sr-only">Quantity</label>
              <input id="product-qty" type="text" inputMode="numeric" pattern="[0-9]*" value={amount} disabled={!inStock || busy}
                onChange={(e) => { if (/^\d{0,2}$/.test(e.target.value)) setAmount(e.target.value); }}
                onBlur={() => setAmount(String(quantity))} />
              <button type="button" aria-label="Increase quantity" disabled={quantity >= max || !inStock || busy}
                onClick={() => setAmount(String(quantity + 1))}><Plus size={15} aria-hidden="true" /></button>
            </div>
            <button type="button" disabled={!inStock || busy} onClick={() => void purchase("add")} className={styles.primary}>
              {pending === "add" ? <Loader2 size={16} className="motion-safe:animate-spin" aria-hidden="true" /> : inStock ? <ShoppingBag size={16} aria-hidden="true" /> : null}
              {pending === "add" ? "Adding…" : inStock ? "Add to bag" : "Sold out"}
            </button>
          </div>
          {inStock && (
            <button type="button" disabled={busy} onClick={() => void purchase("buy")} className={styles.secondary}>
              {pending === "buy" ? "Opening checkout…" : "Buy it now"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
