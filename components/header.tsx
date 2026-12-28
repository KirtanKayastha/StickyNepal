"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, ShoppingBag, UserRound, X, ArrowUpRight, ChevronDown } from "lucide-react";
import { clsx } from "clsx";
import { Logo } from "./logo";
import { useStore } from "./store-provider";
import { useDialogFocus } from "./use-dialog-focus";

const NAV = [
  { label: "Shop all", href: "/shop" },
  { label: "Stickers", links: [
    { label: "Original stickers", href: "/shop?category=stickers" },
    { label: "Band stickers", href: "/shop?category=band-stickers" },
    { label: "Custom stickers", href: "/contact?topic=Custom%20stickers#write" }
  ] },
  { label: "Badges", href: "/shop?category=badges" },
  { label: "Merch", href: "/shop?category=merch" },
  { label: "Posters", links: [
    { label: "Art posters", href: "/shop?category=posters" },
    { label: "Band posters", href: "/shop?category=band-posters" },
    { label: "Wall murals", href: "/wallpapers" }
  ] },
  { label: "About", href: "/about" }
];
const mobileLinks = NAV.flatMap(({ label, href, links }) => links ?? [{ label, href: href! }]);

function DesktopNav() {
  const path = usePathname();
  const category = useSearchParams().get("category");
  const active = path === "/shop" && category ? "/shop?category=" + category : path;
  const [open,setOpen] = useState("");
  const nav = useRef<HTMLElement>(null);

  useEffect(()=>{
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!nav.current?.contains(e.target as Node)) setOpen("");
    }
    document.addEventListener("pointerdown",outside);
    return ()=>document.removeEventListener("pointerdown",outside);
  },[open]);

  return (
    <nav
      ref={nav}
      className="hidden items-center gap-[clamp(1.4rem,2.5vw,3rem)] font-condensed text-[17px] font-bold uppercase tracking-[.075em] lg:flex"
      aria-label="Primary"
      onKeyDown={e=>{
        if (e.key==="Escape" && open) {
          nav.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
          setOpen("");
        }
      }}
      onBlur={e=>{ if (!e.currentTarget.contains(e.relatedTarget)) setOpen(""); }}
    >
      {NAV.map(({label,href,links})=>{
        const selected = links ? links.some(l=>l.href===active) : href===active;
        const className = clsx("flex min-h-11 items-center gap-1.5 uppercase tracking-[inherit] transition-colors hover:text-acid",
          (selected || open===label) && "text-acid");
        if (href) return (
          <Link key={href} className={className} href={href} aria-current={selected?"page":undefined} onClick={()=>setOpen("")}>
            {label}
          </Link>
        );
        if (!links) return null;
        return (
          <div className="relative" key={label}>
            <button type="button" className={className} aria-expanded={open===label}
              aria-controls={open===label?"nav-"+label:undefined}
              onClick={()=>setOpen(open===label?"":label)}>
              {label}
              <ChevronDown aria-hidden="true" size={14} strokeWidth={2.2} className={clsx("transition-transform",open===label && "rotate-180")} />
            </button>
            {open===label && (
              <div className="absolute -left-5 top-full w-[215px] border border-line bg-ink p-2 shadow-2xl" id={"nav-"+label}>
                {links.map(link=>(
                  <Link href={link.href} key={link.href} onClick={()=>setOpen("")}
                    aria-current={active===link.href?"page":undefined}
                    className="flex items-center justify-between px-3 py-3 text-[15px] transition-colors hover:bg-acid hover:text-ink">
                    {link.label} <ArrowUpRight size={16}/>
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function Header() {
  const pathname = usePathname();
  const { cart, setCartOpen, setSearchOpen } = useStore();
  const [menuOpen,setMenuOpen] = useState(false);
  const dialog = useDialogFocus(menuOpen);
  const count = cart?.itemCount ?? 0;

  useEffect(()=>setMenuOpen(false),[pathname]);
  useEffect(()=>{
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent)=>{ if (e.key==="Escape") setMenuOpen(false); };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const close = ()=>setMenuOpen(false);
    desktop.addEventListener("change",close);
    window.addEventListener("keydown",onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow="hidden";
    return ()=>{
      desktop.removeEventListener("change",close);
      window.removeEventListener("keydown",onKey);
      document.body.style.overflow=prev;
    };
  },[menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 h-[var(--header-h)] border-b border-white/15 bg-[#0b0b0c]/95 backdrop-blur-lg">
        <div className="container-x flex h-full items-center justify-between gap-3">
          <Logo />
          <Suspense><DesktopNav /></Suspense>
          <div className="flex items-center sm:gap-2">
            <button type="button" aria-label="Open search" title="Search (/)" onClick={()=>setSearchOpen(true)}
              className="grid h-11 w-10 place-items-center transition-colors hover:text-acid sm:w-11">
              <Search size={22} strokeWidth={1.9} />
            </button>
            <Link href="/account" aria-label="Account and order help"
              className="hidden h-11 w-11 place-items-center transition-colors hover:text-acid sm:grid">
              <UserRound size={22} strokeWidth={1.9}/>
            </Link>
            <button type="button" onClick={()=>setCartOpen(true)}
              aria-label={`Open shopping bag, ${count} item${count===1?"":"s"}`}
              className="relative flex h-11 min-w-10 items-center justify-center gap-2 font-condensed text-[16px] font-bold uppercase tracking-[.06em] transition-colors hover:border-acid hover:text-acid sm:ml-3 sm:border sm:border-white/40 sm:px-4">
              <ShoppingBag size={20} strokeWidth={1.9} />
              <span className="hidden sm:inline">Bag</span>
              <span className="absolute -right-px top-px grid h-[17px] min-w-[17px] place-items-center rounded-full bg-acid px-1 font-mono text-[10px] font-bold tracking-normal text-ink sm:static sm:h-5 sm:min-w-5 sm:text-[11px]">{count}</span>
            </button>
            <button type="button" onClick={()=>setMenuOpen(true)} aria-label="Open navigation menu" aria-expanded={menuOpen}
              className="-mr-2 ml-1 grid h-11 w-10 place-items-center transition-colors hover:text-acid lg:hidden">
              <Menu size={24}/>
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            ref={dialog}
            initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.18}}
            className="fixed inset-0 z-[120] flex flex-col bg-ink lg:hidden"
            role="dialog" aria-modal="true" aria-label="Site navigation"
          >
            <div className="container-x flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-line">
              <Logo onClick={()=>setMenuOpen(false)}/>
              <button type="button" data-initial-focus onClick={()=>setMenuOpen(false)}
                aria-label="Close navigation menu" className="grid h-11 w-11 place-items-center border border-line">
                <X size={22}/>
              </button>
            </div>
            <div className="container-x overflow-y-auto py-4">
              <nav aria-label="Mobile primary">
                {mobileLinks.map(({label,href},i)=>(
                  <Link key={href} href={href} onClick={()=>setMenuOpen(false)}
                    className="group flex items-center gap-4 border-b border-line py-3 font-display text-[clamp(1.6rem,7vw,2.5rem)] uppercase leading-tight hover:text-acid">
                    <span className="font-mono text-[11px] tracking-wider text-ash">{String(i+1).padStart(2,"0")}</span>
                    {label} <ArrowUpRight className="ml-auto shrink-0 text-ash group-hover:text-acid" size={22}/>
                  </Link>
                ))}
              </nav>
              <div className="flex flex-wrap gap-5 py-6 text-sm font-medium">
                <Link href="/account" onClick={()=>setMenuOpen(false)}>Account &amp; orders</Link>
                <Link href="/contact" onClick={()=>setMenuOpen(false)}>Contact</Link>
                <Link href="/shipping" onClick={()=>setMenuOpen(false)}>Shipping</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
