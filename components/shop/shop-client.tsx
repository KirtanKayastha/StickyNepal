"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowUpRight, ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { useDialogFocus } from "@/components/use-dialog-focus";
import { comparePriceForSort } from "@/lib/money";
import type { CategoryDTO, ProductDTO } from "@/lib/types";
import styles from "./shop.module.css";

type Filters = { category: string; q: string; sort: string; avail: string; tag: string };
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
  { value: "new", label: "New arrivals" }
];

function parseFilters(query: string, categories: CategoryDTO[]): Filters {
  const sp = new URLSearchParams(query);
  const category = sp.get("category");
  const sort = sp.get("sort");
  const tag = sp.get("tag");
  return {
    category: categories.find((item) => item.slug === category)?.slug ?? "all",
    q: (sp.get("q") ?? "").slice(0, 80),
    sort: SORTS.find((item) => item.value === sort)?.value ?? "featured",
    avail: sp.get("avail") === "in-stock" ? "in-stock" : "all",
    tag: TAGS.find((item) => item.value === tag)?.value ?? "all"
  };
}

function isAvailable(p: ProductDTO) {
  return p.inStock && !p.priceTba && p.minPricePaisa != null;
}

function filterAndSort(products: ProductDTO[], filters: Filters) {
  const words = filters.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = products.filter((p) => {
    if (filters.category !== "all" && p.category.slug !== filters.category) return false;
    if (filters.tag === "featured" && !p.isFeatured) return false;
    if (filters.tag === "bestseller" && !p.isBestSeller) return false;
    if (filters.tag === "new" && !p.isNew) return false;
    if (filters.avail === "in-stock" && !isAvailable(p)) return false;
    if (!words.length) return true;
    const text = [
      p.name, p.category.name, p.category.slug, p.sku, p.shortDescription, JSON.stringify(p.specs),
      p.isNew && "new", p.isBestSeller && "best seller bestseller", p.isFeatured && "featured"
    ].filter(Boolean).join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });

  const byDate = (a: ProductDTO, b: ProductDTO) => Date.parse(b.createdAt) - Date.parse(a.createdAt);
  const byBestseller = (a: ProductDTO, b: ProductDTO) => Number(b.isBestSeller) - Number(a.isBestSeller);
  switch (filters.sort) {
    case "newest":
      return list.sort(byDate);
    case "best-selling":
      return list.sort((a, b) => byBestseller(a, b) || byDate(a, b));
    case "price-asc":
    case "price-desc":
      return list.sort((a, b) =>
        comparePriceForSort(a.minPricePaisa, b.minPricePaisa, filters.sort === "price-asc" ? "asc" : "desc") ||
        a.name.localeCompare(b.name)
      );
    default:
      return list.sort((a, b) =>
        Number(b.isFeatured) - Number(a.isFeatured) ||
        Number(isAvailable(b)) - Number(isAvailable(a)) ||
        byBestseller(a, b) || byDate(a, b)
      );
  }
}

function ShopInner({ products, categories }: { products: ProductDTO[]; categories: CategoryDTO[] }) {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const filters = useMemo(() => parseFilters(query, categories), [query, categories]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawer = useDialogFocus(drawerOpen);
  const filtered = useMemo(() => filterAndSort(products, filters), [products, filters]);
  const category = categories.find((c) => c.slug === filters.category);
  const tag = TAGS.find((t) => t.value === filters.tag && t.value !== "all");
  const activeCount = Number(Boolean(category)) + Number(Boolean(tag)) + Number(filters.avail === "in-stock");
  const catalogue = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) counts.set(product.category.slug, (counts.get(product.category.slug) ?? 0) + 1);
    return [{ slug: "all", name: "All pieces", count: products.length }, ...categories.map((c) => ({
      slug: c.slug, name: c.name, count: counts.get(c.slug) ?? 0
    }))];
  }, [products, categories]);

  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    const params = new URLSearchParams();
    for (const key of Object.keys(DEFAULT_FILTERS) as (keyof Filters)[]) {
      if (next[key] !== DEFAULT_FILTERS[key]) params.set(key, next[key]);
    }
    const nextQuery = params.toString();
    window.history.replaceState(null, "", nextQuery ? `${pathname}?${nextQuery}` : pathname);
  }

  const clearAll = () => update(DEFAULT_FILTERS);

  useEffect(() => {
    if (!drawerOpen) return;
    const media = window.matchMedia("(min-width: 1024px)");
    function onResize() { if (media.matches) setDrawerOpen(false); }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setDrawerOpen(false); }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    media.addEventListener("change", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      media.removeEventListener("change", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  const filterControls = (
    <div className={styles.filters}>
      <div>
        <h2>Category</h2>
        <ul className={styles.categories}>
          {catalogue.map((item) => (
            <li key={item.slug}>
              <button type="button" aria-pressed={filters.category === item.slug} onClick={() => update({ category: item.slug })}>
                {item.name} <span>{item.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2>Browse by</h2>
        <div className={styles.tags}>
          {TAGS.map((item) => (
            <button key={item.value} type="button" aria-pressed={filters.tag === item.value} onClick={() => update({ tag: item.value })}>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <label className={styles.available}>
        <input type="checkbox" checked={filters.avail === "in-stock"} onChange={(e) => update({ avail: e.target.checked ? "in-stock" : "all" })} />
        Available to buy
      </label>
    </div>
  );

  return (
    <div className={styles.shop}>
      <div className="container-x">
        <header className={styles.heading}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link> <span aria-hidden="true">/</span>
            {category ? <><Link href="/shop">Shop</Link> <span aria-hidden="true">/</span><span aria-current="page">{category.name}</span></> : <span aria-current="page">Shop</span>}
          </nav>
          <div className={styles.titleRow}>
            <h1>{category?.name ?? "The collection"}</h1>
            <p>{category?.description ?? "Stickers, badges, prints and merch from StickyNepal."}</p>
          </div>
        </header>
        <div className={styles.index} aria-label="Product catalogue">
          <aside className={styles.sidebar} aria-label="Product filters">{filterControls}</aside>
          <div className={styles.products}>
            <div className={styles.toolbar}>
              <div className={styles.search}>
                <Search size={17} aria-hidden="true" />
                <label htmlFor="shop-search" className="sr-only">Search products</label>
                <input id="shop-search" type="search" value={filters.q} maxLength={80}
                  onChange={(e) => update({ q: e.target.value })} placeholder="Search the collection" />
                {filters.q && (
                  <button type="button" aria-label="Clear search" onClick={() => {
                    update({ q: "" });
                    document.getElementById("shop-search")?.focus();
                  }}><X size={16} aria-hidden="true" /></button>
                )}
              </div>
              <button type="button" className={styles.filterButton} aria-haspopup="dialog" onClick={() => setDrawerOpen(true)}>
                <SlidersHorizontal size={16} aria-hidden="true" /> Filters{activeCount > 0 && <span className={styles.filterCount}>{activeCount}</span>}
              </button>
              <div className={styles.sort}>
                <label htmlFor="shop-sort" className="sr-only">Sort products</label>
                <select id="shop-sort" value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
                  {SORTS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </div>
            </div>
            <div className={styles.result}>
              <p aria-live="polite">{filtered.length} piece{filtered.length === 1 ? "" : "s"}</p>
              {(activeCount > 0 || filters.q.trim()) && <button type="button" onClick={clearAll}>Clear all filters <X size={14} aria-hidden="true" /></button>}
            </div>
            {filtered.length ? (
              <div className={styles.grid}>
                {filtered.map((product, index) => <ProductCard key={product.id} product={product} priority={index === 0} />)}
              </div>
            ) : (
              <div className={styles.empty}>
                <h2>Nothing here yet.</h2>
                <p>Try a different search or category.</p>
                <button type="button" onClick={clearAll}>Show all pieces <ArrowUpRight size={16} aria-hidden="true" /></button>
              </div>
            )}
          </div>
        </div>
      </div>
      {drawerOpen && (
        <div ref={drawer} className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="shop-filters-heading">
          <div className={styles.scrim} onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <div className={styles.drawer}>
            <header>
              <h2 id="shop-filters-heading">Filter products</h2>
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close filters" data-initial-focus>
                <X size={20} aria-hidden="true" />
              </button>
            </header>
            <div className={styles.drawerBody}>{filterControls}</div>
            <footer>
              {activeCount > 0 && <button type="button" onClick={clearAll}>Clear all</button>}
              <button type="button" onClick={() => setDrawerOpen(false)}>Show {filtered.length} result{filtered.length === 1 ? "" : "s"}</button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}

export function ShopClient({ products, categories }: { products: ProductDTO[]; categories: CategoryDTO[] }) {
  return (
    <Suspense fallback={<div className={styles.shop}><div className="container-x py-10" role="status">Loading the collection…</div></div>}>
      <ShopInner products={products} categories={categories} />
    </Suspense>
  );
}
