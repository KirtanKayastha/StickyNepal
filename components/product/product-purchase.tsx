"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Banknote,
  Check,
  Loader2,
  Mail,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck
} from "lucide-react";
import { clsx } from "clsx";
import { useStore } from "../store-provider";
import { SITE } from "@/lib/constants";
import { formatNPR, PRICE_TBA_LABEL } from "@/lib/money";
import type { ProductDTO } from "@/lib/types";

export function ProductPurchase({ product }: { product: ProductDTO }) {
  const router = useRouter();
  const { addItem, cartMutating, notify } = useStore();
  const initialVariant =
    product.variants.find((v) => v.isDefault && v.inStock) ??
    product.variants.find((v) => v.inStock) ??
    product.variants[0];
  const [variantId, setVariantId] = useState(initialVariant?.id ?? "");
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    const first =
      product.variants.find((v) => v.isDefault && v.inStock) ??
      product.variants.find((v) => v.inStock) ??
      product.variants[0];
    setVariantId(first?.id ?? "");
    setQty(1);
  }, [product.id, product.variants]);

  const selected = product.variants.find((v) => v.id === variantId) ?? initialVariant;
  const selectedStock = selected?.stock ?? 0;
  const maxQty = Math.max(1, Math.min(selectedStock, 10));
  // Price TBA (to be announced): the product is browsable but not purchasable until a price is set.
  const priceTba = product.priceTba || product.minPricePaisa == null;
  const price = priceTba ? null : selected?.pricePaisa ?? product.minPricePaisa;
  const compareAt =
    !priceTba && price != null && product.compareAtPricePaisa != null && product.pricePaisa != null
      ? product.compareAtPricePaisa + Math.max(0, price - product.pricePaisa)
      : null;
  const tbaSubject = `${product.name} (${product.sku}) — price enquiry`;
  const tbaMessage = `Hi StickyNepal,\n\nWhat's the price of ${product.name} (${product.sku})? Please let me know when it's announced.`;
  const tbaContactHref = `/contact?topic=${encodeURIComponent("Something else")}&subject=${encodeURIComponent(tbaMessage)}`;
  const tbaMailHref = `mailto:${SITE.email}?subject=${encodeURIComponent(tbaSubject)}&body=${encodeURIComponent(tbaMessage)}`;

  const isMerchGrid =
    product.category.slug === "merch" &&
    product.variants.some((v) => v.option1 && v.option2);

  const colors = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.option1).filter((v): v is string => Boolean(v)))),
    [product.variants]
  );
  const sizes = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.option2).filter((v): v is string => Boolean(v)))),
    [product.variants]
  );

  const selectedColor = selected?.option1 ?? "";
  const selectedSize = selected?.option2 ?? "";

  function pickVariant(id: string) {
    setVariantId(id);
    setQty(1);
  }

  function pickColor(color: string) {
    const sameSize = product.variants.find((v) => v.option1 === color && v.option2 === selectedSize && v.inStock);
    const anyInStock = product.variants.find((v) => v.option1 === color && v.inStock);
    const any = product.variants.find((v) => v.option1 === color);
    const target = sameSize ?? anyInStock ?? any;
    if (target) pickVariant(target.id);
  }

  function pickSize(size: string) {
    const match = product.variants.find((v) => v.option1 === selectedColor && v.option2 === size);
    if (match && match.inStock) pickVariant(match.id);
  }

  function colorHasStock(color: string) {
    return product.variants.some((v) => v.option1 === color && v.inStock);
  }
  function sizeStock(size: string) {
    const m = product.variants.find((v) => v.option1 === selectedColor && v.option2 === size);
    return m?.inStock ?? false;
  }

  const inStock = Boolean(selected?.inStock);
  const busy = adding || buying || cartMutating;
  const optionLabel =
    product.variants.length === 1
      ? "Option"
      : product.category.slug === "posters" || product.category.slug === "wallpapers" || product.category.slug === "badges"
        ? "Size"
        : product.category.slug === "stickers" || product.category.slug === "band-stickers"
          ? "Finish"
          : product.variants.some((v) => /inch/i.test(v.label))
            ? "Size"
            : "Option";

  async function handleAdd() {
    if (priceTba || !selected || !inStock || busy) return;
    setAdding(true);
    await addItem(product.id, selected.id, qty);
    setAdding(false);
  }

  async function handleBuyNow() {
    if (priceTba || !selected || !inStock || busy) return;
    setBuying(true);
    const res = await addItem(product.id, selected.id, qty, {
      openDrawer: false,
      silent: true
    });
    if (res.ok) {
      router.push("/checkout");
    } else {
      setBuying(false);
    }
  }

  return (
    <div>
      {/* price + availability */}
      <div className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-y border-line py-5">
        <div>
          {priceTba ? (
            <p
              className="font-mono text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-none text-lilac"
              data-price-tba="true"
            >
              {PRICE_TBA_LABEL}
            </p>
          ) : (
            <p className="font-mono text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-none text-bone">
              {price === 0 ? <span className="text-acid">FREE</span> : formatNPR(price ?? 0)}
            </p>
          )}
          {compareAt != null && price != null && compareAt > price && (
            <p className="mt-1.5 font-mono text-[11px] text-ash line-through">{formatNPR(compareAt)}</p>
          )}
          <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ash/75">
            {priceTba ? "To be announced · NPR · per piece" : "NPR · Inclusive of all taxes"}
          </p>
        </div>
        <div className="text-right">
          <p
            className={clsx(
              "inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]",
              priceTba ? "text-lilac" : !inStock ? "text-[#ff8f7a]" : "text-acid"
            )}
          >
            <span
              className={clsx(
                "inline-block h-1.5 w-1.5 rounded-full",
                priceTba ? "bg-lilac" : !inStock ? "bg-[#ff8f7a]" : "bg-acid"
              )}
            />
            {priceTba
              ? "Price TBA — not on sale yet"
              : !selected
                ? "Unavailable"
                : !inStock
                  ? "Sold out — pick another option"
                  : selected.lowStock
                    ? `Low stock — only ${selectedStock} left`
                    : "In stock — ready to ship"}
          </p>
          <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ash/70">
            SKU: {selected?.sku ?? product.sku}
          </p>
        </div>
      </div>

      {/* options */}
      <div className="mt-7 space-y-6">
        {isMerchGrid ? (
          <>
            <div>
              <div className="mb-3 flex items-baseline justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
                  Colour — <span className="text-bone">{selectedColor}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => {
                  const active = selectedColor === c;
                  const has = colorHasStock(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => pickColor(c)}
                      aria-pressed={active}
                      className={clsx(
                        "inline-flex items-center gap-2 border px-4 py-2.5 font-condensed text-[15px] font-bold uppercase tracking-[0.1em] transition-all",
                        active
                          ? "border-acid bg-acid text-ink"
                          : has
                            ? "border-line text-bone hover:border-bone/70"
                            : "border-line/60 text-ash/50 line-through hover:border-line"
                      )}
                    >
                      <span
                        className={clsx(
                          "inline-block h-3 w-3 border",
                          c.toLowerCase().includes("bone") || c.toLowerCase().includes("natural")
                            ? "border-ink/30 bg-[#D9CFBB]"
                            : "border-bone/30 bg-[#151515]"
                        )}
                      />
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
                  Size — <span className="text-bone">{selectedSize || "Select"}</span>
                </p>
                {product.slug !== "stickynepal-tote-bag" && (
                  <a
                    href="#size-guide"
                    className="link-underline font-mono text-[10px] uppercase tracking-[0.16em] text-acid"
                  >
                    Size guide
                  </a>
                )}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {sizes.map((s) => {
                  const active = selectedSize === s;
                  const has = sizeStock(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => pickSize(s)}
                      disabled={!has}
                      aria-pressed={active}
                      title={!has ? "Sold out in this colour" : undefined}
                      className={clsx(
                        "flex h-12 items-center justify-center border font-mono text-[12px] font-bold uppercase tracking-[0.08em] transition-all",
                        active
                          ? "border-acid bg-acid text-ink"
                          : has
                            ? "border-line text-bone hover:border-bone/70"
                            : "cursor-not-allowed border-line/50 text-ash/35 line-through"
                      )}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              {!sizeStock(selectedSize) && (
                <p className="mt-2 font-mono text-[10px] uppercase tracking-wide text-[#ff8f7a]">
                  This colour is sold out in your selected size. Try another size or colour.
                </p>
              )}
            </div>
          </>
        ) : (
          <div>
            <div className="mb-3 flex items-baseline justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
                {optionLabel} — <span className="text-bone">{selected?.label}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => {
                const active = v.id === variantId;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => pickVariant(v.id)}
                    disabled={!v.inStock}
                    aria-pressed={active}
                    className={clsx(
                      "inline-flex items-center gap-2 border px-4 py-3 font-condensed text-[15px] font-bold uppercase tracking-[0.1em] transition-all",
                      active
                        ? "border-acid bg-acid text-ink"
                        : v.inStock
                          ? "border-line text-bone hover:border-bone/70"
                          : "cursor-not-allowed border-line/50 text-ash/40 line-through"
                    )}
                  >
                    {v.label}
                    {!priceTba && v.pricePaisa != null && (
                      <span className={clsx("font-mono text-[10px] font-medium", active ? "text-ink/70" : "text-ash")}>
                        {formatNPR(v.pricePaisa)}
                      </span>
                    )}
                    {active && <Check className="h-3.5 w-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* quantity + CTAs — or an honest "Price TBA" panel with no way to buy yet */}
      {priceTba ? (
        <div className="mt-7" data-tba-panel="true">
          <div className="border border-lilac/40 bg-lilac/[0.06] p-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-lilac">
              Price TBA — to be announced
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-bone/85">
              We&apos;re still finalising the price for this piece, so it can&apos;t be ordered online yet. Ask us about
              it and we&apos;ll reply with the price as soon as it&apos;s announced — no obligation to buy.
            </p>
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <Link href={tbaContactHref} className="btn-acid h-[48px] flex-1 !px-4 text-[14px]">
                Ask about this piece <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={tbaMailHref} className="btn-outline h-[48px] flex-1 !py-0 text-[14px]">
                <Mail className="h-4 w-4" /> Email us
              </a>
            </div>
          </div>
          <p className="mt-3 flex items-center justify-center gap-2 text-center font-mono text-[9px] uppercase tracking-[0.16em] text-ash/70">
            <ShieldCheck className="h-3.5 w-3.5 text-lilac" /> No payment is taken until a price is announced
          </p>
        </div>
      ) : (
      <div className="mt-7">
        <div className="flex items-stretch gap-3">
          <div className="flex shrink-0 items-center border border-line">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1 || !inStock}
              aria-label="Decrease quantity"
              className="flex h-full w-11 items-center justify-center text-bone transition-colors hover:bg-bone hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-bone"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <label htmlFor="product-qty" className="sr-only">
              Quantity
            </label>
            <input
              id="product-qty"
              type="number"
              inputMode="numeric"
              min={1}
              max={maxQty}
              value={qty}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (Number.isNaN(n)) return;
                setQty(Math.min(maxQty, Math.max(1, Math.floor(n))));
              }}
              className="qty-input h-full w-10 border-0 bg-transparent text-center font-mono text-[13px] font-bold text-bone focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
              disabled={qty >= maxQty || !inStock}
              aria-label="Increase quantity"
              className="flex h-full w-11 items-center justify-center text-bone transition-colors hover:bg-bone hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-bone"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={!inStock || busy}
            className="btn-acid h-[52px] flex-1 !px-4 text-[15px] sm:text-[16px]"
          >
            {adding ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Adding…
              </>
            ) : !inStock ? (
              "Sold out"
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" /> Add to bag
              </>
            )}
          </button>
        </div>
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={!inStock || busy}
          className="btn-outline mt-3 h-[52px] w-full !py-0 text-[15px] sm:text-[16px]"
        >
          {buying ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Taking you to checkout…
            </>
          ) : (
            "Buy it now"
          )}
        </button>
        <p className="mt-3 flex items-center justify-center gap-2 text-center font-mono text-[9px] uppercase tracking-[0.16em] text-ash/70">
          <ShieldCheck className="h-3.5 w-3.5 text-acid" /> Price, stock and totals are verified on the server
        </p>
      </div>
      )}

      {/* trust strip */}
      <ul className="mt-7 grid gap-2.5 border-t border-line pt-6 text-[13px] leading-snug text-bone/75">
        <li className="flex items-start gap-3">
          <Truck className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
          <span>Ships across Nepal from Kathmandu in 2–4 working days.</span>
        </li>
        <li className="flex items-start gap-3">
          <Banknote className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
          <span>Cash on Delivery available where configured. Card and wallet payments use prepaid checkout.</span>
        </li>
        <li className="flex items-start gap-3">
          <Package className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
          <span>Free shipping on physical orders over Rs. 2,500.</span>
        </li>
      </ul>
    </div>
  );
}
