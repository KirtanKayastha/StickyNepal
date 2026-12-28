"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Plus, X } from "lucide-react";
import { clsx } from "clsx";
import { ArtImage } from "./art-image";
import { useStore } from "./store-provider";
import { formatNPR, formatPriceRange } from "@/lib/money";
import { usesContainFit } from "@/lib/product-display";
import type { ProductDTO } from "@/lib/types";

export function productHref(product: Pick<ProductDTO, "slug">) {
  return `/product/${product.slug}`;
}

export function ProductCard({
  product,
  aspectClass,
  fit,
  priority = false,
  className,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw",
  hideQuickAdd = false,
  showDescription = false
}: {
  product: ProductDTO;
  aspectClass?: string;
  fit?: "cover" | "contain";
  priority?: boolean;
  className?: string;
  sizes?: string;
  hideQuickAdd?: boolean;
  showDescription?: boolean;
}) {
  const { addItem, cartMutating } = useStore();
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const defaultVariant =
    product.variants.find((v) => v.isDefault && v.inStock) ??
    product.variants.find((v) => v.inStock) ??
    product.variants[0];
  const [variantId, setVariantId] = useState<string>(defaultVariant?.id ?? "");
  useEffect(() => {
    setVariantId(defaultVariant?.id ?? "");
    setOpen(false);
  }, [product.id, defaultVariant?.id]);

  const href = productHref(product);
  const imageAspect = aspectClass ?? "aspect-[4/5]";
  const objectFit = fit ?? (usesContainFit(product) ? "contain" : "cover");
  const img1 = product.images[0]?.url ?? "";
  const img2 = product.images[1]?.url;
  // Price TBA (to be announced): no selling price yet — show an honest label, never a made-up number,
  // and no quick-add button (the server refuses to sell TBA items anyway).
  const priceTba = product.priceTba || product.minPricePaisa == null;
  const isFree = !priceTba && product.maxPricePaisa === 0;
  const priceLabel = priceTba
    ? "Price TBA"
    : formatPriceRange(product.minPricePaisa, product.maxPricePaisa);
  const compareAt =
    !priceTba && product.compareAtPricePaisa && product.minPricePaisa != null && product.compareAtPricePaisa > product.minPricePaisa
      ? formatNPR(product.compareAtPricePaisa)
      : null;
  const selectedVariant = product.variants.find((v) => v.id === variantId) ?? defaultVariant;
  const multi = product.variants.length > 1;

  const lowStock = product.variants.some((v) => v.inStock && v.lowStock);
  const availability = priceTba ? "Price TBA" : !product.inStock ? "Sold out" : lowStock ? "Low stock" : "In stock";

  async function quickAdd() {
    if (priceTba || adding || cartMutating) return;
    if (multi && !open) {
      setOpen(true);
      return;
    }
    if (!selectedVariant) return;
    setAdding(true);
    const result = await addItem(product.id, selectedVariant.id, 1);
    setAdding(false);
    if (result.ok) setOpen(false);
  }

  return (
    <article className={clsx("group relative flex min-w-0 flex-col", className)}>
      <div className="relative">
        <Link
          href={href}
          aria-label={`View ${product.name}`}
          className={clsx(
            "relative block overflow-hidden border border-line/80 bg-[#101010]",
            imageAspect
          )}
        >
          <ArtImage
            src={img1}
            alt={product.images[0]?.alt || product.name}
            fill
            priority={priority}
            sizes={sizes}
            className={clsx(
              "transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]",
              objectFit === "contain" ? "object-contain" : "object-cover",
              img2 && "group-hover:opacity-0"
            )}
          />
          {img2 && (
            <ArtImage
              src={img2}
              alt={product.images[1]?.alt || `${product.name} alternate view`}
              fill
              sizes={sizes}
              className={clsx(
                "opacity-0 transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045] group-hover:opacity-100",
                objectFit === "contain" ? "object-contain" : "object-cover"
              )}
            />
          )}
          {/* corner ticks */}
          <span className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l border-t border-bone/30" />
          <span className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b border-r border-bone/30" />
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/55 to-transparent opacity-70" />

          {/* labels */}
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
            {product.isNew && (
              <span className="bg-acid px-2 py-1 font-mono text-[8px] font-bold uppercase leading-none tracking-[0.18em] text-ink">
                New
              </span>
            )}
            {product.isBestSeller && (
              <span className="bg-bone px-2 py-1 font-mono text-[8px] font-bold uppercase leading-none tracking-[0.18em] text-ink">
                Best Seller
              </span>
            )}
            {isFree && (
              <span className="bg-violet px-2 py-1 font-mono text-[8px] font-bold uppercase leading-none tracking-[0.18em] text-bone">
                Free
              </span>
            )}
            {priceTba && (
              <span className="bg-violet px-2 py-1 font-mono text-[8px] font-bold uppercase leading-none tracking-[0.18em] text-bone">
                Price TBA
              </span>
            )}
          </div>
          <span className="pointer-events-none absolute right-3 top-3 z-10 font-mono text-[8px] uppercase tracking-[0.16em] text-bone/45">
            {product.sku}
          </span>
        </Link>

        {/* Price TBA: no quick-add — a passive label that clicks through to the product page */}
        {priceTba && !hideQuickAdd && (
          <div className="pointer-events-none absolute inset-x-2 bottom-2 z-20 sm:inset-x-3 sm:bottom-3">
            <span className="inline-flex items-center border border-lilac/40 bg-ink/85 px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-lilac backdrop-blur-md">
              Price TBA — to be announced
            </span>
          </div>
        )}

        {/* Quick add */}
        {!hideQuickAdd && !priceTba && (
          <div className="absolute inset-x-2 bottom-2 z-20 sm:inset-x-3 sm:bottom-3">
            {open && multi ? (
              <div
                className="border border-bone/25 bg-[#0B0B0B]/[0.97] p-3 shadow-[0_16px_40px_rgba(0,0,0,0.6)] backdrop-blur-md"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-acid">
                    Pick your option
                  </p>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close quick add options"
                    className="p-0.5 text-ash hover:text-bone"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex items-stretch gap-1.5">
                  <label htmlFor={`quick-${product.id}`} className="sr-only">
                    Choose option for {product.name}
                  </label>
                  <select
                    id={`quick-${product.id}`}
                    value={variantId}
                    onChange={(e) => setVariantId(e.target.value)}
                    className="min-w-0 flex-1 border border-line bg-ink px-2.5 py-2 font-mono text-[11px] text-bone focus:border-acid focus:outline-none"
                  >
                    {product.variants.map((v) => (
                      <option key={v.id} value={v.id} disabled={!v.inStock}>
                        {v.label}
                        {!v.inStock
                          ? " — sold out"
                          : v.pricePaisa != null
                            ? ` — ${formatNPR(v.pricePaisa)}`
                            : ""}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={quickAdd}
                    disabled={adding || !selectedVariant?.inStock || cartMutating}
                    className="inline-flex shrink-0 items-center gap-1.5 bg-acid px-3.5 font-condensed text-[12px] font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-bone disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {adding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                    Add
                  </button>
                </div>
                {selectedVariant && !selectedVariant.inStock && (
                  <p className="mt-1.5 font-mono text-[9px] uppercase tracking-wide text-[#ff8f7a]">
                    That option is sold out.
                  </p>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={quickAdd}
                disabled={adding || cartMutating || (!product.inStock && !multi)}
                aria-label={
                  multi
                    ? `Choose options to add ${product.name} to bag`
                    : `Quick add ${product.name} to bag`
                }
                className="flex w-full items-center justify-between gap-2 border border-bone/20 bg-ink/85 px-3 py-2.5 text-left backdrop-blur-md transition-all duration-300 hover:border-acid hover:bg-acid hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-bone/20 disabled:hover:bg-ink/85 disabled:hover:text-bone sm:w-auto sm:min-w-[132px]"
              >
                <span className="flex items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.16em]">
                  {adding ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : !product.inStock && !multi ? (
                    <X className="h-3.5 w-3.5" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  {!product.inStock && !multi ? "Sold out" : multi ? "Quick add" : "Add to bag"}
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Meta */}
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">
            {product.category.name}
          </p>
          <h3 className="mt-1">
            <Link
              href={href}
              className="font-condensed text-[19px] font-bold uppercase leading-[1.02] tracking-[0.04em] text-bone transition-colors group-hover:text-acid sm:text-[21px]"
            >
              {product.name}
            </Link>
          </h3>
        </div>
        <div className="shrink-0 text-right">
          <p
            className={clsx(
              "font-mono text-[12px] font-bold sm:text-[13px]",
              isFree ? "text-acid" : priceTba ? "text-lilac" : "text-bone"
            )}
          >
            {priceLabel}
          </p>
          {compareAt && <p className="font-mono text-[10px] text-ash line-through">{compareAt}</p>}
        </div>
      </div>
      {showDescription && (
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-ash">{product.shortDescription}</p>
      )}
      <div className="mt-1.5 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.15em]">
        <span
          className={clsx(
            "inline-block h-1.5 w-1.5 rounded-full",
            availability === "Price TBA"
              ? "bg-lilac"
              : availability === "Sold out"
                ? "bg-ash/50"
                : availability === "Low stock"
                  ? "bg-violet"
                  : "bg-acid"
          )}
        />
        <span className={clsx(availability === "Sold out" ? "text-ash/70" : "text-bone/65")}>
          {availability === "Price TBA" ? "To be announced" : availability}
        </span>
      </div>
    </article>
  );
}
