"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Clock, Loader2, Search, TrendingUp, X } from "lucide-react";
import { useStore } from "./store-provider";
import { ArtImage } from "./art-image";
import { formatNPR } from "@/lib/money";
import { SUGGESTED_SEARCHES } from "@/lib/constants";
import type { SearchProductDTO } from "@/lib/types";
import { useDialogFocus } from "./use-dialog-focus";

const CATEGORY_LINKS = [
  { slug: "band-stickers", label: "Band Stickers" },
  { slug: "stickers", label: "Stickers" },
  { slug: "badges", label: "Badges" },
  { slug: "merch", label: "Merch" },
  { slug: "posters", label: "Posters" },
  { slug: "band-posters", label: "Band Posters" },
  { slug: "wallpapers", label: "Wallpapers" }
];

function browseHref(slug: string) {
  return slug === "wallpapers" ? "/wallpapers" : `/shop?category=${slug}`;
}

function readRecent(): SearchProductDTO[] {
  try {
    const raw = localStorage.getItem("sn_recent");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SearchProductDTO[]).slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState<{
    request: string;
    results: SearchProductDTO[];
    total: number;
    error?: true;
  } | null>(null);
  const [recent, setRecent] = useState<SearchProductDTO[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialog = useDialogFocus(searchOpen);
  const request = query.trim();
  const current = response?.request === request ? response : null;
  const results = current?.results ?? [];
  const total = current?.total ?? 0;
  const loading = !current;

  const close = useCallback(() => setSearchOpen(false), [setSearchOpen]);

  // `/` and Cmd/Ctrl+K open search (when not typing in a field).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!searchOpen && document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return;
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (e.key === "/" && !typing && !searchOpen) {
        e.preventDefault();
        setSearchOpen(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (searchOpen) setSearchOpen(false);
        else setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  // Focus + recent items when opened
  useEffect(() => {
    if (!searchOpen) return;
    setRecent(readRecent());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, close]);

  // Live search with a short debounce so typing feels instant.
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!searchOpen) return;
    const controller = new AbortController();
    setResponse(null);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(request)}`, {
          signal: controller.signal,
          cache: "no-store"
        });
        if (!res.ok) throw new Error("search failed");
        const data = (await res.json()) as { results: SearchProductDTO[]; total: number };
        if (!controller.signal.aborted) setResponse({ request, results: data.results, total: data.total });
      } catch {
        if (!controller.signal.aborted) setResponse({ request, error: true, results: [], total: 0 });
      }
    }, request ? 130 : 30);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [request, retry, searchOpen]);

  const isQuery = request.length > 0;

  function pickSuggestion(term: string) {
    setQuery(term);
    inputRef.current?.focus();
  }

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          ref={dialog}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[125] flex flex-col bg-[#080808]/[0.985]"
          role="dialog"
          aria-modal="true"
          aria-label="Search StickyNepal"
        >
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" />
          <div className="pointer-events-none absolute -left-24 top-1/3 h-[420px] w-[420px] rounded-full bg-violet/20 blur-[110px]" />
          <div className="pointer-events-none absolute -right-20 bottom-0 h-[320px] w-[320px] rounded-full bg-acid/[0.06] blur-[100px]" />

          <div className="relative flex h-[72px] shrink-0 items-center justify-between border-b border-line px-5 sm:px-8 lg:px-12">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-ash">
              <span className="h-1.5 w-1.5 bg-acid" /> Search the stash
            </p>
            <button
              type="button"
              onClick={close}
              className="group flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-bone transition-colors hover:text-acid"
              aria-label="Close search"
            >
              <span className="hidden items-center gap-1.5 border border-line px-2 py-1 text-ash sm:inline-flex">
                ESC
              </span>
              Close <X className="h-4 w-4" />
            </button>
          </div>

          <motion.div
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="no-scrollbar relative flex-1 overflow-y-auto overscroll-contain"
          >
            <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12">
              {/* input */}
              <div className="relative flex items-center gap-4 border-b-2 border-bone/25 pb-3 transition-colors focus-within:border-acid">
                <Search className="h-7 w-7 shrink-0 text-acid sm:h-9 sm:w-9" strokeWidth={1.6} />
                <label htmlFor="site-search" className="sr-only">
                  Search products by name or category
                </label>
                <input
                  ref={inputRef}
                  data-initial-focus
                  id="site-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="TYPE WHAT YOU'RE AFTER…"
                  autoComplete="off"
                  spellCheck={false}
                  className="min-w-0 flex-1 bg-transparent py-1 font-display text-[clamp(1.65rem,5vw,4rem)] uppercase leading-none tracking-wide text-bone placeholder:text-bone/20 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="flex h-9 w-9 shrink-0 items-center justify-center border border-line text-ash transition-colors hover:border-acid hover:text-acid"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                {loading && <Loader2 className="h-5 w-5 shrink-0 motion-safe:animate-spin text-acid" aria-hidden="true" />}
              </div>

              {/* suggestions */}
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">Try:</span>
                {SUGGESTED_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => pickSuggestion(term)}
                    className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                      query.toLowerCase() === term.toLowerCase()
                        ? "border-acid bg-acid text-ink"
                        : "border-line text-bone/80 hover:border-acid hover:text-acid"
                    }`}
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* categories */}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">Browse:</span>
                {CATEGORY_LINKS.map((c) => (
                  <Link
                    key={c.slug}
                    href={browseHref(c.slug)}
                    onClick={close}
                    className="link-underline font-condensed text-[15px] font-semibold uppercase tracking-[0.14em] text-bone/85 hover:text-acid"
                  >
                    {c.label}
                  </Link>
                ))}
              </div>

              <div className="mt-10 grid gap-10 lg:grid-cols-12">
                {/* results */}
                <div className="lg:col-span-8">
                  <div className="mb-4 flex items-center justify-between gap-3 border-b border-line pb-3">
                    <h3 aria-live="polite" className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-acid">
                      {isQuery ? <Search className="h-3.5 w-3.5" /> : <TrendingUp className="h-3.5 w-3.5" />}
                      {loading ? "Searching…" : current?.error ? "Search unavailable" : isQuery ? `Live results — ${total}` : "Trending in the stash"}
                    </h3>
                    {isQuery && !loading && !current?.error && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ash">
                        {total === 0 ? "0 matches" : total > results.length ? `Showing ${results.length} of ${total}` : `${results.length} shown`}
                      </span>
                    )}
                  </div>

                  {current?.error ? (
                    <div className="border border-line bg-coal p-8 text-center">
                      <p className="font-condensed text-xl uppercase tracking-wide text-bone">Search couldn&apos;t load. Try again.</p>
                      <button type="button" onClick={() => setRetry((attempt) => attempt + 1)} className="btn-outline mt-4">
                        Try again
                      </button>
                    </div>
                  ) : !loading && results.length === 0 ? (
                    <div className="relative overflow-hidden border border-line bg-coal p-8 sm:p-10">
                      <div className="bg-halftone pointer-events-none absolute -right-6 -top-6 h-40 w-40 text-violet/30" />
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ash">Dead end / nothing found</p>
                      <h4 className="mt-3 font-display text-[clamp(2.4rem,5vw,3.8rem)] uppercase leading-[0.9] text-bone">
                        No matches.
                        <br />
                        <span className="text-outline-acid">Try louder.</span>
                      </h4>
                      <p className="mt-4 max-w-md text-sm leading-relaxed text-ash">
                        We couldn&apos;t find anything for &ldquo;{query.trim()}&rdquo;. Check the spelling, try a
                        category, or poke around the full collection.
                      </p>
                      <div className="mt-6 flex flex-wrap gap-3">
                        <Link href="/shop" onClick={close} className="btn-acid">
                          Browse everything <ArrowRight className="h-4 w-4" />
                        </Link>
                        <button type="button" onClick={() => pickSuggestion("Third Eye")} className="btn-outline">
                          Try &ldquo;Third Eye&rdquo;
                        </button>
                      </div>
                    </div>
                  ) : (
                    <ul className="grid gap-x-6 sm:grid-cols-2">
                      {results.map((p, i) => {
                        const href = `/product/${p.slug}`;
                        return (
                          <motion.li
                            key={p.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: Math.min(i * 0.035, 0.24), duration: 0.32 }}
                          >
                            <Link
                              href={href}
                              onClick={close}
                              className="group flex items-center gap-4 border-b border-line/80 py-3.5 transition-colors hover:border-acid/60"
                            >
                              <div className="relative h-[72px] w-[60px] shrink-0 overflow-hidden border border-line bg-coal">
                                <ArtImage
                                  src={p.image}
                                  alt={p.name}
                                  fill
                                  sizes="60px"
                                  className={`transition-transform duration-500 group-hover:scale-110 ${
                                    p.categorySlug === "band-stickers" || p.categorySlug === "stickers"
                                      ? "object-contain"
                                      : "object-cover"
                                  }`}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ash">
                                  {p.categoryName}
                                  {p.isNew && <span className="ml-2 text-acid">New</span>}
                                  {p.isBestSeller && <span className="ml-2 text-violet">Best seller</span>}
                                </p>
                                <p className="mt-1 font-condensed text-[19px] font-bold uppercase leading-none tracking-[0.05em] text-bone transition-colors group-hover:text-acid">
                                  {p.name}
                                </p>
                                <p className="mt-1.5 font-mono text-[11px] text-bone/70">
                                  {p.priceTba || p.pricePaisa == null
                                    ? "Price TBA"
                                    : p.pricePaisa === 0
                                      ? "FREE"
                                      : formatNPR(p.pricePaisa)}
                                </p>
                              </div>
                              <ArrowUpRight className="h-4 w-4 shrink-0 text-ash transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-acid" />
                            </Link>
                          </motion.li>
                        );
                      })}
                    </ul>
                  )}

                  {isQuery && results.length > 0 && (
                    <Link
                      href={`/shop?q=${encodeURIComponent(request)}`}
                      onClick={close}
                      className="group mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-acid transition-colors hover:text-bone"
                    >
                      See all matches in the collection
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  )}
                </div>

                {/* sidebar: recent */}
                <aside className="lg:col-span-4">
                  <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
                    <h3 className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-bone">
                      <Clock className="h-3.5 w-3.5 text-violet" /> Recently viewed
                    </h3>
                  </div>
                  {recent.length === 0 ? (
                    <div className="border border-dashed border-line p-5">
                      <p className="text-sm leading-relaxed text-ash">
                        Nothing yet. Open a product and it&apos;ll wait for you here — no account needed.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {CATEGORY_LINKS.slice(0, 3).map((c) => (
                          <Link
                            key={c.slug}
                            href={browseHref(c.slug)}
                            onClick={close}
                            className="chip hover:border-acid hover:text-acid"
                          >
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <ul className="space-y-1">
                      {recent.map((p) => {
                        const href = `/product/${p.slug}`;
                        return (
                          <li key={`recent-${p.id}`}>
                            <Link
                              href={href}
                              onClick={close}
                              className="group flex items-center gap-3 border-b border-line/60 py-3 transition-colors hover:border-acid/50"
                            >
                              <div className="relative h-12 w-11 shrink-0 overflow-hidden border border-line bg-coal">
                                <ArtImage src={p.image} alt={p.name} fill sizes="44px" className="object-cover" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-condensed text-[16px] font-semibold uppercase tracking-[0.05em] text-bone group-hover:text-acid">
                                  {p.name}
                                </p>
                                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ash">
                                  {p.categoryName} ·{" "}
                                  {p.priceTba || p.pricePaisa == null
                                    ? "Price TBA"
                                    : p.pricePaisa === 0
                                      ? "Free"
                                      : formatNPR(p.pricePaisa)}
                                </p>
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <div className="relative mt-8 hidden overflow-hidden border border-line bg-coal p-5 lg:block">
                    <div className="bg-halftone pointer-events-none absolute -bottom-6 -right-6 h-32 w-32 text-violet/40" />
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-acid">Shortcut</p>
                    <p className="mt-2 font-display text-2xl uppercase leading-none text-bone">
                      Press <span className="text-acid">/</span> anywhere
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ash">
                      Jump straight into search from any page. Esc closes it. Cmd / Ctrl + K works too.
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
