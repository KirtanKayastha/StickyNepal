"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { clsx } from "clsx";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { comparePriceForSort } from "@/lib/money";
import type { CategoryDTO, ProductDTO } from "@/lib/types";

type Filters = {
  category: string;
  q: string;
  sort: string;
  avail: string;
  tag: string;
};

const DEFAULT_FILTERS: Filters = { category: "all", q: "", sort: "featured", avail: "all", tag: "all" };
const SORTS = [
  { value: "featured", label: "Featured first" },
  { value: "newest", label: "Newest arrivals" },
  { value: "best-selling", label: "Best sellers" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" }
];
const TAGS = [
  { value: "all", label: "Everything" },
  { value: "featured", label: "Featured" },
  { value: "bestseller", label: "Best sellers" },
  { value: "new", label: "New drops" }
];

function parseFilters(sp: URLSearchParams, validCats: string[]): Filters {
  const cat = sp.get("category") || "all";
  const q = sp.get("q") || "";
  const sort = sp.get("sort") || "featured";
  const tag = sp.get("tag") || "all";
  const avail = sp.get("avail") === "in-stock" ? "in-stock" : "all";
  return {
    category: validCats.includes(cat) ? cat : "all",
    q: q.slice(0, 80),
    sort: SORTS.some((s) => s.value === sort) ? sort : "featured",
    avail,
    tag: TAGS.some((t) => t.value === tag) ? tag : "all"
  };
}

function filtersToQuery(f: Filters): string {
  const p = new URLSearchParams();
  if (f.category !== "all") p.set("category", f.category);
  if (f.q.trim()) p.set("q", f.q.trim());
  if (f.sort !== "featured") p.set("sort", f.sort);
  if (f.avail === "in-stock") p.set("avail", "in-stock");
  if (f.tag !== "all") p.set("tag", f.tag);
  return p.toString();
}

function sameFilters(a: Filters, b: Filters) {
  return a.category === b.category && a.q === b.q && a.sort === b.sort && a.avail === b.avail && a.tag === b.tag;
}

function ShopInner({ products, categories }: { products: ProductDTO[]; categories: CategoryDTO[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const validCats = useMemo(() => categories.map((c) => c.slug), [categories]);
  const [filters, setFilters] = useState<Filters>(() =>
    parseFilters(new URLSearchParams(searchParams.toString()), validCats)
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Keep state in sync when the URL changes from outside (header links, back/forward).
  const searchKey = searchParams.toString();
  useEffect(() => {
    const next = parseFilters(new URLSearchParams(searchKey), validCats);
    setFilters((prev) => (sameFilters(prev, next) ? prev : next));
  }, [searchKey, validCats]);

  // Escape closes mobile filter drawer + body scroll lock
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    setFilters(next);
    const qs = filtersToQuery(next);
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
  }

  function clearAll() {
    setFilters(DEFAULT_FILTERS);
    window.history.replaceState(null, "", pathname);
  }

  const activeCategory = categories.find((c) => c.slug === filters.category) ?? null;

  const counts = useMemo(() => {
    const base = products.filter((p) => {
      if (filters.category !== "all" && p.category.slug !== filters.category) return false;
      if (filters.tag === "featured" && !p.isFeatured) return false;
      if (filters.tag === "bestseller" && !p.isBestSeller) return false;
      if (filters.tag === "new" && !p.isNew) return false;
      return true;
    });
    return base.length;
  }, [products, filters.category, filters.tag]);

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const list = products.filter((p) => {
      if (filters.category !== "all" && p.category.slug !== filters.category) return false;
      if (filters.tag === "featured" && !p.isFeatured) return false;
      if (filters.tag === "bestseller" && !p.isBestSeller) return false;
      if (filters.tag === "new" && !p.isNew) return false;
      if (filters.avail === "in-stock" && !p.inStock) return false;
      if (q) {
        const haystack = [
          p.name,
          p.category.name,
          p.category.slug,
          p.sku,
          p.shortDescription,
          p.isNew ? "new" : "",
          p.isBestSeller ? "best seller bestseller" : "",
          p.isFeatured ? "featured" : "",
          JSON.stringify(p.specs)
        ]
          .join(" ")
          .toLowerCase();
        if (!q.split(/\s+/).every((word) => haystack.includes(word))) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (filters.sort) {
      case "newest":
        sorted.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
        break;
      case "best-selling":
        sorted.sort(
          (a, b) =>
            Number(b.isBestSeller) - Number(a.isBestSeller) ||
            +new Date(b.createdAt) - +new Date(a.createdAt)
        );
        break;
      case "price-asc":
        sorted.sort((a, b) => comparePriceForSort(a.minPricePaisa, b.minPricePaisa, "asc") || a.name.localeCompare(b.name));
        break;
      case "price-desc":
        sorted.sort((a, b) => comparePriceForSort(a.minPricePaisa, b.minPricePaisa, "desc") || a.name.localeCompare(b.name));
        break;
      default:
        sorted.sort(
          (a, b) =>
            Number(b.isFeatured) - Number(a.isFeatured) ||
            Number(b.isBestSeller) - Number(a.isBestSeller) ||
            +new Date(b.createdAt) - +new Date(a.createdAt)
        );
    }
    return sorted;
  }, [products, filters]);

  const activeCount =
    (filters.category !== "all" ? 1 : 0) +
    (filters.q.trim() ? 1 : 0) +
    (filters.avail === "in-stock" ? 1 : 0) +
    (filters.tag !== "all" ? 1 : 0);

  const filterControls = (
    <div className="space-y-8">
      <div>
        <h3 className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-ash">Category</h3>
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => update({ category: "all" })}
              aria-pressed={filters.category === "all"}
              className={clsx(
                "flex w-full items-center justify-between border-l-2 py-2 pl-3 pr-1 text-left font-condensed text-[17px] font-semibold uppercase tracking-[0.08em] transition-colors",
                filters.category === "all"
                  ? "border-acid bg-coal text-acid"
                  : "border-transparent text-bone/75 hover:border-line hover:text-bone"
              )}
            >
              All objects
              <span className="font-mono text-[10px] tracking-normal text-ash">{products.length}</span>
            </button>
          </li>
          {categories.map((c) => {
            const count = products.filter((p) => p.category.slug === c.slug).length;
            const active = filters.category === c.slug;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => update({ category: c.slug })}
                  aria-pressed={active}
                  className={clsx(
                    "flex w-full items-center justify-between border-l-2 py-2 pl-3 pr-1 text-left font-condensed text-[17px] font-semibold uppercase tracking-[0.08em] transition-colors",
                    active
                      ? "border-acid bg-coal text-acid"
                      : "border-transparent text-bone/75 hover:border-line hover:text-bone"
                  )}
                >
                  {c.name}
                  <span className="font-mono text-[10px] tracking-normal text-ash">{count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <h3 className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-ash">Edit</h3>
        <div className="flex flex-wrap gap-2">
          {TAGS.map((t) => {
            const active = filters.tag === t.value;
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => update({ tag: t.value })}
                aria-pressed={active}
                className={clsx(
                  "border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors",
                  active
                    ? "border-acid bg-acid text-ink"
                    : "border-line text-bone/75 hover:border-bone/60 hover:text-bone"
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-ash">Availability</h3>
        <div className="space-y-2">
          {[
            { value: "all", label: "Show everything" },
            { value: "in-stock", label: "In stock & available now" }
          ].map((opt) => (
            <label
              key={opt.value}
              className="flex cursor-pointer items-center gap-2.5 font-condensed text-[16px] font-semibold uppercase tracking-[0.07em] text-bone/80 transition-colors hover:text-bone"
            >
              <input
                type="radio"
                name="shop-availability"
                value={opt.value}
                checked={filters.avail === opt.value}
                onChange={() => update({ avail: opt.value })}
                className="sr-only"
              />
              <span
                className={clsx(
                  "flex h-4 w-4 items-center justify-center border transition-colors",
                  filters.avail === opt.value ? "border-acid bg-acid" : "border-line bg-transparent"
                )}
              >
                {filters.avail === opt.value && <span className="h-1.5 w-1.5 bg-ink" />}
              </span>
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-acid transition-colors hover:text-bone"
        >
          <X className="h-3.5 w-3.5" /> Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <>
      {/* Page header */}
      <section className="relative overflow-hidden border-b border-line bg-ink">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-24 top-0 h-[380px] w-[380px] rounded-full bg-violet/25 blur-[100px]" />
        <div className="pointer-events-none absolute right-[8%] top-1/2 hidden h-[300px] w-[300px] -translate-y-1/2 lg:block">
          <div className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-lilac/35" />
          <div className="absolute inset-10 rounded-full border border-violet/50" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-display text-[clamp(4rem,7vw,6.6rem)] uppercase leading-none text-bone/[0.08]">
              {String(filtered.length).padStart(2, "0")}
            </span>
          </div>
          <span className="absolute right-4 top-6 font-display text-2xl text-acid">✦</span>
          <span className="absolute bottom-8 left-2 font-mono text-sm text-lilac">+</span>
        </div>
        <div className="container-x relative py-10 sm:py-14 lg:py-16">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
            <Link href="/" className="transition-colors hover:text-acid">
              Home
            </Link>
            <span>/</span>
            <Link href="/shop" className={clsx(activeCategory ? "transition-colors hover:text-acid" : "text-bone")}>
              Shop
            </Link>
            {activeCategory && (
              <>
                <span>/</span>
                <span className="text-bone">{activeCategory.name}</span>
              </>
            )}
          </nav>
          <p className="eyebrow mb-4 flex items-center gap-2">
            <span className="h-1.5 w-6 bg-acid" /> Catalogue / Vol. 01 — {products.length} objects
          </p>
          <motion.h1
            key={activeCategory?.slug ?? "all"}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl font-display text-[clamp(3.2rem,8.6vw,8rem)] uppercase leading-[0.85] tracking-[0.01em] text-bone"
          >
            {activeCategory ? (
              <>
                {activeCategory.name}
                <span className="text-acid">.</span>
              </>
            ) : (
              <>
                The <span className="text-outline">collection.</span>
              </>
            )}
          </motion.h1>
          <p className="mt-5 max-w-xl font-serif text-[22px] italic leading-snug text-ash sm:text-[25px]">
            {activeCategory?.description || "Find something that feels like you."}
          </p>
        </div>
      </section>

      {/* Catalogue */}
      <section className="relative bg-ink py-10 sm:py-14" aria-label="Product catalogue">
        <div className="container-x">
          <div className="flex flex-col gap-8 lg:flex-row lg:gap-10 xl:gap-14">
            {/* Desktop sidebar */}
            <aside className="hidden w-[236px] shrink-0 lg:block">
              <div className="sticky top-[96px]">
                {filterControls}
                <div className="mt-10 border-t border-line pt-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">Undecided?</p>
                  <p className="mt-2 text-sm leading-relaxed text-ash">
                    Not sure what fits your vibe? We can help you pick.
                  </p>
                  <Link
                    href="/contact"
                    className="link-underline mt-3 inline-flex items-center gap-1.5 font-condensed text-[15px] font-bold uppercase tracking-[0.14em] text-acid"
                  >
                    Talk to a human <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </aside>

            <div className="min-w-0 flex-1">
              {/* Toolbar */}
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <label htmlFor="shop-search" className="sr-only">
                    Search products
                  </label>
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
                  <input
                    id="shop-search"
                    type="search"
                    value={filters.q}
                    onChange={(e) => update({ q: e.target.value })}
                    placeholder="SEARCH THE COLLECTION…"
                    className="field !py-3 !pl-10 !pr-9 font-mono !text-[12px] uppercase tracking-[0.1em]"
                  />
                  {filters.q && (
                    <button
                      type="button"
                      onClick={() => update({ q: "" })}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ash hover:text-bone"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="inline-flex h-[46px] items-center gap-2 border border-line px-4 font-condensed text-[14px] font-bold uppercase tracking-[0.14em] text-bone transition-colors hover:border-acid hover:text-acid lg:hidden"
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    Filters
                    {activeCount > 0 && (
                      <span className="flex h-5 w-5 items-center justify-center bg-acid font-mono text-[10px] text-ink">
                        {activeCount}
                      </span>
                    )}
                  </button>
                  <div className="relative h-[46px] flex-1 sm:w-[210px] sm:flex-none">
                    <label htmlFor="shop-sort" className="sr-only">
                      Sort products
                    </label>
                    <select
                      id="shop-sort"
                      value={filters.sort}
                      onChange={(e) => update({ sort: e.target.value })}
                      className="field h-full appearance-none !py-0 !pr-9 font-condensed !text-[14px] font-bold uppercase tracking-[0.12em]"
                    >
                      {SORTS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-acid" />
                  </div>
                </div>
              </div>

              {/* Active chips + count */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash" aria-live="polite">
                  Showing <span className="text-bone">{filtered.length}</span> of {products.length} objects
                  {filters.q.trim() && (
                    <>
                      {" "}
                      for &ldquo;<span className="text-acid">{filters.q.trim()}</span>&rdquo;
                    </>
                  )}
                </p>
                <div className="flex flex-wrap gap-2">
                  {filters.category !== "all" && (
                    <button
                      type="button"
                      onClick={() => update({ category: "all" })}
                      className="chip !border-acid/60 !text-acid hover:!bg-acid hover:!text-ink"
                    >
                      {activeCategory?.name || filters.category} <X className="h-3 w-3" />
                    </button>
                  )}
                  {filters.tag !== "all" && (
                    <button
                      type="button"
                      onClick={() => update({ tag: "all" })}
                      className="chip !border-acid/60 !text-acid hover:!bg-acid hover:!text-ink"
                    >
                      {TAGS.find((t) => t.value === filters.tag)?.label} <X className="h-3 w-3" />
                    </button>
                  )}
                  {filters.avail === "in-stock" && (
                    <button
                      type="button"
                      onClick={() => update({ avail: "all" })}
                      className="chip !border-acid/60 !text-acid hover:!bg-acid hover:!text-ink"
                    >
                      In stock <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Product grid / empty state */}
              {filtered.length === 0 ? (
                <div className="relative overflow-hidden border border-line bg-coal">
                  <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
                  <div className="bg-halftone pointer-events-none absolute -right-10 -top-10 h-56 w-56 text-violet/30" />
                  <div className="relative px-6 py-14 sm:px-12 sm:py-20">
                    <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-acid">Empty shelf / 0 results</p>
                    <h2 className="mt-4 font-display text-[clamp(3rem,6vw,5.4rem)] uppercase leading-[0.86] text-bone">
                      Nothing here.
                      <br />
                      <span className="text-outline">Yet.</span>
                    </h2>
                    <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ash">
                      No objects match that exact combination of filters. Try a wider net — or clear everything and
                      start fresh.
                    </p>
                    <div className="mt-7 flex flex-wrap gap-3">
                      <button type="button" onClick={clearAll} className="btn-acid">
                        Clear all filters <ArrowRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => update({ category: "all", tag: "all", avail: "all", q: "" , sort: "newest" })}
                        className="btn-outline"
                      >
                        See newest drops
                      </button>
                    </div>
                    <div className="mt-8 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ash">Popular:</span>
                      {["band-stickers", "stickers", "merch"].map((slug) => (
                        <button
                          key={slug}
                          type="button"
                          onClick={() => update({ category: slug, tag: "all", avail: "all", q: "" })}
                          className="chip hover:border-acid hover:text-acid"
                        >
                          {categories.find((c) => c.slug === slug)?.name ?? slug}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 md:grid-cols-3 md:gap-y-12">
                  {filtered.map((p, i) => (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: Math.min(i * 0.025, 0.24), ease: [0.22, 1, 0.36, 1] }}
                    >
                      <ProductCard
                        product={p}
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        priority={i < 3}
                      />
                    </motion.div>
                  ))}
                </div>
              )}

              {filtered.length > 0 && (
                <Reveal className="mt-16 border-t border-line pt-8 text-center">
                  <p className="font-serif text-2xl italic text-ash">Still hungry? The next drop is already brewing.</p>
                  <Link href="/wallpapers" className="btn-outline mt-5">
                    Wall murals for cafés &amp; studios <ArrowRight className="h-4 w-4" />
                  </Link>
                </Reveal>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[135] lg:hidden" role="dialog" aria-modal="true" aria-label="Filter products">
            <motion.button
              type="button"
              aria-label="Close filters"
              onClick={() => setDrawerOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 h-full w-full cursor-default bg-black/75 backdrop-blur-[3px]"
              tabIndex={-1}
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 top-0 flex h-[100dvh] w-full max-w-[380px] flex-col border-l border-line bg-[#0D0D0D] shadow-[-30px_0_70px_rgba(0,0,0,0.6)]"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-acid">Refine the stash</p>
                  <h2 className="font-display text-[28px] uppercase leading-none text-bone">Filters</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close filters"
                  className="flex h-10 w-10 items-center justify-center border border-line text-bone hover:border-acid hover:text-acid"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-6">{filterControls}</div>
              <div className="shrink-0 border-t border-line bg-[#0A0A0A] p-4">
                <button type="button" onClick={() => setDrawerOpen(false)} className="btn-acid w-full">
                  Show {filtered.length} result{filtered.length === 1 ? "" : "s"}
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export function ShopClient({ products, categories }: { products: ProductDTO[]; categories: CategoryDTO[] }) {
  return (
    <Suspense
      fallback={
        <div className="container-x py-24">
          <div className="h-28 w-2/3 animate-pulse bg-iron" />
          <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse bg-iron" />
            ))}
          </div>
        </div>
      }
    >
      <ShopInner products={products} categories={categories} />
    </Suspense>
  );
}
