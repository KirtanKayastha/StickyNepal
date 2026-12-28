"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Boxes,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Store,
  X
} from "lucide-react";
import { clsx } from "clsx";
import { LogoMark } from "@/components/logo";

const NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Products", href: "/admin/products", icon: Package, exact: false },
  { label: "Inventory", href: "/admin/inventory", icon: Boxes, exact: false },
  { label: "Categories", href: "/admin/categories", icon: FolderKanban, exact: false },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag, exact: false }
];

export function AdminShell({
  user,
  children
}: {
  user: { name: string; email: string };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* still redirect */
    }
    window.location.assign("/admin/login");
  }

  function isActive(item: (typeof NAV)[number]) {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(item.href + "/");
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] shrink-0 items-center gap-3 border-b border-line px-5">
        <LogoMark size={40} />
        <div>
          <p className="font-gothic text-[24px] leading-none text-bone">StickyNepal</p>
          <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.22em] text-acid">Admin / Back office</p>
        </div>
      </div>

      <nav aria-label="Admin" className="flex-1 space-y-1 p-4">
        <p className="mb-3 px-3 font-mono text-[9px] uppercase tracking-[0.22em] text-ash/70">Manage store</p>
        {NAV.map((item) => {
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 border-l-2 px-3 py-3 font-condensed text-[18px] font-bold uppercase tracking-[0.08em] transition-colors",
                active
                  ? "border-acid bg-coal text-acid"
                  : "border-transparent text-bone/70 hover:bg-coal/60 hover:text-bone"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-line p-4">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-2 border border-line px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-bone/75 transition-colors hover:border-acid hover:text-acid"
        >
          <span className="inline-flex items-center gap-2">
            <Store className="h-3.5 w-3.5" /> View storefront
          </span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
        <div className="flex items-center gap-3 border border-line bg-coal p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-violet font-mono text-[12px] font-bold text-bone">
            {user.name.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-condensed text-[16px] font-bold uppercase leading-none tracking-[0.05em] text-bone">
              {user.name}
            </p>
            <p className="mt-1 truncate font-mono text-[9px] text-ash">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            disabled={loggingOut}
            aria-label="Log out of admin"
            title="Log out"
            className="shrink-0 p-1.5 text-ash transition-colors hover:text-[#ff8f7a] disabled:opacity-40"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B0B0B]">
      <a
        href="#admin-main"
        className="sr-only z-[400] bg-acid px-4 py-3 font-condensed text-sm font-bold uppercase tracking-widest text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to admin content
      </a>

      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-line bg-ink lg:block">{sidebar}</aside>

      {/* mobile top bar */}
      <div className="sticky top-0 z-40 flex h-[60px] items-center justify-between border-b border-line bg-ink/95 px-4 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2.5">
          <LogoMark size={34} />
          <div>
            <p className="font-gothic text-[22px] leading-none text-bone">StickyNepal</p>
            <p className="font-mono text-[7px] uppercase tracking-[0.2em] text-acid">Admin</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open admin menu"
          className="flex h-10 w-10 items-center justify-center border border-line text-bone hover:border-acid hover:text-acid"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[140] lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
            <motion.button
              type="button"
              aria-label="Close admin menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 h-full w-full bg-black/75"
              tabIndex={-1}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 top-0 h-full w-[290px] max-w-[86vw] border-r border-line bg-ink"
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close admin menu"
                className="absolute right-3 top-4 z-10 flex h-9 w-9 items-center justify-center border border-line text-bone"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebar}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="lg:pl-[264px]">
        <main id="admin-main" className="mx-auto w-full max-w-[1500px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
