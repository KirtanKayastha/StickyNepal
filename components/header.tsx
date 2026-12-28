"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, ShoppingBag, UserRound, X, ArrowUpRight } from "lucide-react";
import { clsx } from "clsx";
import { Logo } from "./logo";
import { useStore } from "./store-provider";

const NAV = [
  { label: "Home", href: "/", key: "home" },
  { label: "Shop", href: "/shop", key: "shop" },
  { label: "Band Stickers", href: "/shop?category=band-stickers", key: "band-stickers" },
  { label: "Stickers", href: "/shop?category=stickers", key: "stickers" },
  { label: "Badges", href: "/shop?category=badges", key: "badges" },
  { label: "Merch", href: "/shop?category=merch", key: "merch" },
  { label: "Posters", href: "/shop?category=posters", key: "posters" },
  { label: "Band Posters", href: "/shop?category=band-posters", key: "band-posters" },
  { label: "Wallpapers", href: "/wallpapers", key: "wallpapers" }
];

export function Header() {
  const pathname = usePathname();
  const { cart, setCartOpen, setSearchOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const count = cart?.itemCount ?? 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  function isActive(key: string) {
    if (key === "home") return pathname === "/";
    if (key === "wallpapers") return pathname === "/wallpapers";
    if (key === "shop") return pathname === "/shop";
    return false;
  }

  return (
    <>
      <header
        className={clsx(
          "sticky top-0 z-50 h-[72px] w-full transition-[background-color,border-color,backdrop-filter] duration-500",
          scrolled || menuOpen
            ? "border-b border-line/80 bg-ink/85 shadow-[0_12px_44px_rgba(0,0,0,0.45)] backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        )}
      >
        <div className="container-x flex h-full items-center justify-between gap-4">
          <Logo onClick={() => setMenuOpen(false)} />

          <nav aria-label="Primary" className="hidden items-center gap-3 lg:flex xl:gap-4 2xl:gap-6">
            {NAV.map((item) => {
              const active = isActive(item.key);
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={clsx(
                    "link-underline relative shrink-0 whitespace-nowrap py-1 font-condensed text-[13px] font-semibold uppercase leading-none tracking-[0.1em] transition-colors xl:text-[14px] xl:tracking-[0.12em] 2xl:text-[15px] 2xl:tracking-[0.15em]",
                    item.key === "home" && "hidden xl:inline",
                    active ? "text-acid" : "text-bone/80 hover:text-bone"
                  )}
                >
                  {item.label}
                  {active && (
                    <span className="absolute -bottom-[9px] left-1/2 h-1 w-1 -translate-x-1/2 rotate-45 bg-acid" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              className="group relative flex h-10 w-10 items-center justify-center text-bone transition-colors hover:text-acid"
            >
              <Search className="h-[19px] w-[19px]" strokeWidth={1.8} />
              <span className="pointer-events-none absolute -bottom-4 right-0 hidden font-mono text-[8px] uppercase tracking-widest text-ash opacity-0 transition-opacity group-hover:opacity-100 lg:block">
                press /
              </span>
            </button>
            <Link
              href="/account"
              aria-label="Account and order help"
              className="hidden h-10 w-10 items-center justify-center text-bone transition-colors hover:text-acid sm:flex"
            >
              <UserRound className="h-[19px] w-[19px]" strokeWidth={1.8} />
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag, ${count} item${count === 1 ? "" : "s"}`}
              className="relative flex h-10 w-10 items-center justify-center text-bone transition-colors hover:text-acid"
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.8} />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={count}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 24 }}
                  className={clsx(
                    "absolute right-0 top-0.5 flex h-[17px] min-w-[17px] items-center justify-center px-1 font-mono text-[9px] font-bold leading-none",
                    count > 0 ? "bg-acid text-ink" : "bg-line text-bone"
                  )}
                >
                  {count}
                </motion.span>
              </AnimatePresence>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              className="ml-0.5 flex h-10 w-10 items-center justify-center text-bone transition-colors hover:text-acid lg:hidden"
            >
              <Menu className="h-[22px] w-[22px]" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[120] flex flex-col bg-ink lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
          >
            <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
            <div className="pointer-events-none absolute -right-24 top-24 h-[360px] w-[360px] rounded-full bg-violet/25 blur-[90px]" />
            <div className="relative flex h-[72px] shrink-0 items-center justify-between border-b border-line px-5 sm:px-8">
              <Logo onClick={() => setMenuOpen(false)} />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-11 w-11 items-center justify-center border border-line text-bone transition-colors hover:border-acid hover:text-acid"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex flex-1 flex-col overflow-y-auto px-5 py-7 sm:px-8">
              <p className="eyebrow mb-5 flex items-center gap-2">
                <span className="h-1.5 w-1.5 bg-acid" /> Menu — 08 routes
              </p>
              <nav aria-label="Mobile primary" className="flex flex-col">
                {NAV.map((item, i) => (
                  <motion.div
                    key={item.key}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 + i * 0.045, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="border-b border-line/70"
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="group flex items-baseline justify-between gap-4 py-3.5"
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="font-mono text-[10px] tracking-[0.2em] text-ash">
                          0{i + 1}
                        </span>
                        <span className="font-display text-[clamp(2rem,10vw,3.1rem)] uppercase leading-[0.95] tracking-wide text-bone transition-colors group-hover:text-acid">
                          {item.label}
                        </span>
                      </span>
                      <ArrowUpRight className="h-6 w-6 shrink-0 text-ash transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-acid" />
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <div className="mt-8 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setSearchOpen(true);
                  }}
                  className="btn-outline !justify-start"
                >
                  <Search className="h-4 w-4" /> Search
                </button>
                <Link href="/account" onClick={() => setMenuOpen(false)} className="btn-outline !justify-start">
                  <UserRound className="h-4 w-4" /> Account
                </Link>
              </div>

              <div className="mt-auto flex items-end justify-between gap-4 pt-10">
                <p className="font-serif text-xl italic text-ash">Stick it. Wear it. Live it.</p>
                <div className="flex gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-bone/70">
                  <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" className="hover:text-acid">
                    IG
                  </a>
                  <a href="https://www.tiktok.com/" target="_blank" rel="noopener noreferrer" className="hover:text-acid">
                    TT
                  </a>
                  <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" className="hover:text-acid">
                    FB
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
