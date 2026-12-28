"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "./store-provider";
import { ArtImage } from "./art-image";
import { LogoMark } from "./logo";
import { formatNPR } from "@/lib/money";

export function CartDrawer() {
  const {
    cart,
    cartLoading,
    cartMutating,
    cartOpen,
    setCartOpen,
    updateItem,
    removeItem,
    lowStockNotice,
    clearLowStockNotice
  } = useStore();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => closeRef.current?.focus(), 80);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(t);
    };
  }, [cartOpen, setCartOpen]);

  useEffect(() => {
    if (!cartOpen) clearLowStockNotice();
  }, [cartOpen, clearLowStockNotice]);

  const items = cart?.items ?? [];
  const isEmpty = !cartLoading && items.length === 0;
  const shippingRemaining = cart
    ? Math.max(0, cart.freeShippingThresholdPaisa - cart.subtotalPaisa)
    : 0;
  const progress = cart && cart.freeShippingThresholdPaisa > 0
    ? Math.min(100, (cart.subtotalPaisa / cart.freeShippingThresholdPaisa) * 100)
    : 100;

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-[130]" role="dialog" aria-modal="true" aria-label="Shopping bag">
          <motion.button
            type="button"
            aria-label="Close shopping bag"
            onClick={() => setCartOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 h-full w-full cursor-default bg-black/75 backdrop-blur-[3px]"
            tabIndex={-1}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-0 flex h-[100dvh] w-full max-w-[470px] flex-col border-l border-line bg-[#0D0D0D] shadow-[-30px_0_80px_rgba(0,0,0,0.6)]"
          >
            {/* header */}
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-5 sm:px-6">
              <div className="flex items-baseline gap-3">
                <h2 className="font-display text-[30px] uppercase leading-none tracking-wide text-bone">
                  Your Bag
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-acid">
                  [{String(cart?.itemCount ?? 0).padStart(2, "0")}]
                </span>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close shopping bag"
                className="flex h-10 w-10 items-center justify-center border border-line text-bone transition-colors hover:border-acid hover:text-acid"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* free shipping bar */}
            {items.length > 0 && (
              <div className="shrink-0 border-b border-line bg-coal px-5 py-3.5 sm:px-6">
                <div className="mb-2 flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em]">
                  <span className={shippingRemaining === 0 ? "text-acid" : "text-bone/80"}>
                    {shippingRemaining === 0
                      ? "✦ Free shipping unlocked"
                      : `${formatNPR(shippingRemaining)} away from free shipping`}
                  </span>
                  <span className="text-ash">{Math.round(progress)}%</span>
                </div>
                <div className="h-1 w-full overflow-hidden bg-line">
                  <motion.div
                    className="h-full bg-acid"
                    initial={false}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
              </div>
            )}

            {/* body */}
            <div className="no-scrollbar flex-1 overflow-y-auto overscroll-contain">
              {cartLoading && !cart ? (
                <div className="space-y-5 p-5 sm:p-6" aria-label="Loading bag">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex animate-pulse gap-4">
                      <div className="h-28 w-24 shrink-0 bg-iron" />
                      <div className="flex-1 space-y-3 py-1">
                        <div className="h-3 w-2/3 bg-iron" />
                        <div className="h-2.5 w-1/3 bg-iron" />
                        <div className="h-8 w-24 bg-iron" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : isEmpty ? (
                <div className="flex h-full flex-col items-center justify-center px-8 py-14 text-center">
                  <div className="relative mb-7 flex h-36 w-36 items-center justify-center">
                    <div className="absolute inset-0 rounded-full border border-dashed border-violet/50" />
                    <div className="absolute inset-4 rounded-full border border-line" />
                    <div className="absolute -inset-3 rounded-full bg-violet/20 blur-2xl" />
                    <LogoMark size={84} className="relative rotate-[-6deg]" />
                    <span className="absolute -right-1 top-2 font-mono text-acid">✦</span>
                    <span className="absolute bottom-3 left-0 font-mono text-xs text-violet">+</span>
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ash">Bag status: suspiciously empty</p>
                  <h3 className="mt-3 font-display text-4xl uppercase leading-[0.92] text-bone">
                    Nothing stuck
                    <br />
                    <span className="text-outline">yet.</span>
                  </h3>
                  <p className="mt-4 max-w-[260px] text-sm leading-relaxed text-ash">
                    Your bag is feeling a little too clean. Let&apos;s fix that.
                  </p>
                  <Link href="/shop" onClick={() => setCartOpen(false)} className="btn-acid mt-7">
                    Start sticking <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-line/70">
                  {items.map((item) => {
                    const href = `/product/${item.slug}`;
                    const maxQ = Math.min(item.maxQuantity ?? 10, 10);
                    return (
                      <li key={item.id} className="flex gap-4 p-5 sm:p-6">
                        <Link
                          href={href}
                          onClick={() => setCartOpen(false)}
                          className="relative block h-[118px] w-[96px] shrink-0 overflow-hidden border border-line bg-coal"
                        >
                          <ArtImage
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="96px"
                            className="object-cover transition-transform duration-500 hover:scale-105"
                          />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">
                                {item.categoryName}
                              </p>
                              <Link
                                href={href}
                                onClick={() => setCartOpen(false)}
                                className="mt-1 block font-condensed text-[19px] font-bold uppercase leading-[1.05] tracking-[0.04em] text-bone transition-colors hover:text-acid"
                              >
                                {item.name}
                              </Link>
                              {item.variantLabel && (
                                <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ash">
                                  {item.variantLabel}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              disabled={cartMutating}
                              aria-label={`Remove ${item.name} from bag`}
                              className="shrink-0 p-1 text-ash transition-colors hover:text-[#ff8f7a] disabled:opacity-40"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                            <div className="flex items-center border border-line">
                              <button
                                type="button"
                                aria-label={`Decrease quantity of ${item.name}`}
                                disabled={cartMutating || item.quantity <= 1}
                                onClick={() => updateItem(item.id, item.quantity - 1)}
                                className="flex h-8 w-8 items-center justify-center text-bone transition-colors hover:bg-bone hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-bone"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center font-mono text-xs text-bone" aria-live="polite">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase quantity of ${item.name}`}
                                disabled={cartMutating || item.quantity >= maxQ}
                                onClick={() => updateItem(item.id, item.quantity + 1)}
                                className="flex h-8 w-8 items-center justify-center text-bone transition-colors hover:bg-bone hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-bone"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <div className="text-right">
                              <p className="font-mono text-[13px] font-bold text-bone">
                                {formatNPR(item.lineTotalPaisa)}
                              </p>
                              {item.quantity > 1 && (
                                <p className="font-mono text-[9px] text-ash">{formatNPR(item.unitPricePaisa)} each</p>
                              )}
                            </div>
                          </div>
                          {!item.available && (
                            <p className="mt-2 font-mono text-[10px] uppercase tracking-wide text-[#ff8f7a]">
                              {item.priceTba
                                ? "Price is now TBA (to be announced) — remove this item to check out."
                                : "Stock changed — remove or lower quantity."}
                            </p>
                          )}
                          {item.available && item.maxQuantity != null && item.maxQuantity <= 3 && (
                            <p className="mt-2 font-mono text-[10px] uppercase tracking-wide text-acid">
                              Only {item.maxQuantity} left in this option
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* footer */}
            {items.length > 0 && cart && (
              <div className="shrink-0 border-t border-line bg-[#0B0B0B] px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                {lowStockNotice && (
                  <p className="mb-3 border border-violet/50 bg-violet/15 px-3 py-2 font-mono text-[10px] uppercase tracking-wide text-bone">
                    {lowStockNotice}
                  </p>
                )}
                <dl className="space-y-2 font-mono text-[12px]">
                  <div className="flex items-center justify-between">
                    <dt className="text-ash">Subtotal</dt>
                    <dd className="text-bone">{formatNPR(cart.subtotalPaisa)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-ash">Shipping estimate (from)</dt>
                    <dd className={cart.shippingEstimatePaisa === 0 ? "text-acid" : "text-bone"}>
                      {cart.shippingEstimatePaisa === 0 ? "FREE" : formatNPR(cart.shippingEstimatePaisa)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-line pt-3">
                    <dt className="font-condensed text-[16px] font-bold uppercase tracking-[0.14em] text-bone">
                      Total estimate
                    </dt>
                    <dd className="text-[18px] font-bold text-acid">{formatNPR(cart.totalEstimatePaisa)}</dd>
                  </div>
                </dl>
                <p className="mt-2 text-[11px] leading-relaxed text-ash/80">
                  Shipping is estimated from Rs. 80 and confirmed at checkout based on your province.
                </p>
                <div className="mt-4 grid gap-2">
                  <Link
                    href="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="btn-acid w-full !py-[18px] text-[16px]"
                  >
                    Proceed to checkout <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    className="inline-flex items-center justify-center gap-2 py-2 font-condensed text-[14px] font-semibold uppercase tracking-[0.16em] text-ash transition-colors hover:text-bone"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" /> Continue shopping
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
