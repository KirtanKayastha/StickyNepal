import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Logo } from "./logo";
import { NewsletterForm } from "./newsletter-form";
import { SITE } from "@/lib/constants";

const shopLinks = [
  { label: "Band Stickers", href: "/shop?category=band-stickers" },
  { label: "Stickers", href: "/shop?category=stickers" },
  { label: "Badges", href: "/shop?category=badges" },
  { label: "Merch", href: "/shop?category=merch" },
  { label: "Posters", href: "/shop?category=posters" },
  { label: "Band Posters", href: "/shop?category=band-posters" },
  { label: "Wall murals", href: "/wallpapers" }
];

const exploreLinks = [
  { label: "The Collection", href: "/shop" },
  { label: "About StickyNepal", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Account & Orders", href: "/account" }
];

const helpLinks = [
  { label: "FAQs", href: "/faqs" },
  { label: "Shipping Info", href: "/shipping" },
  { label: "Art Credits", href: "/credits" },
  { label: "Admin Login", href: "/admin/login" }
];

const socials = [
  { label: "Instagram", href: SITE.instagram },
  { label: "TikTok", href: SITE.tiktok },
  { label: "Facebook", href: SITE.facebook }
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-[#0A0A0A]">
      {/* Newsletter */}
      <section aria-labelledby="newsletter-heading" className="border-b border-line">
        <div className="container-x grid items-center gap-6 py-10 md:grid-cols-2 md:gap-9 lg:py-14">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-ash">Studio newsletter</p>
            <h2
              id="newsletter-heading"
              className="mt-3 font-display text-[clamp(2.4rem,4.4vw,4.6rem)] leading-[1.08] text-bone"
            >
              New prints &amp; <em className="font-serif text-[1.1em] text-[#e5c7f5]">restocks.</em>
            </h2>
          </div>
          <NewsletterForm />
        </div>
      </section>

      {/* Link columns */}
      <section className="border-b border-line">
        <div className="container-x grid grid-cols-2 gap-x-5 gap-y-8 py-10 sm:grid-cols-3 lg:grid-cols-12 lg:py-14">
          <div className="col-span-full lg:col-span-5">
            <Logo />
            <address className="mt-3 text-sm not-italic text-bone/80">
              <a href={`mailto:${SITE.email}`} className="underline underline-offset-4 hover:text-acid">{SITE.email}</a>
            </address>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-bone/80 transition-colors hover:text-acid"
                >
                  {s.label}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ))}
            </div>
          </div>

          <FooterColumn title="Shop" links={shopLinks} className="lg:col-span-2" />
          <FooterColumn title="Explore" links={exploreLinks} className="lg:col-span-3" />
          <FooterColumn title="Help" links={helpLinks} className="lg:col-span-2" />
        </div>
      </section>

      {/* Bottom bar */}
      <div className="container-x flex flex-col gap-3 py-6 font-mono text-[10px] uppercase tracking-[0.16em] text-ash sm:flex-row sm:items-center sm:justify-between">
        <p className="text-bone/75">© StickyNepal</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3 w-3 text-violet" /> Kathmandu, Nepal
          </span>
          <Link href="/credits" className="transition-colors hover:text-acid">
            Art &amp; image credits
          </Link>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
  className
}: {
  title: string;
  links: { label: string; href: string }[];
  className?: string;
}) {
  return (
    <div className={className}>
      <h3 className="mb-3 font-mono text-[11px] uppercase tracking-widest text-ash">{title}</h3>
      <ul>
        {links.map((l) => (
          <li key={l.href + l.label}>
            <Link
              href={l.href}
              className="inline-flex min-h-9 items-center text-sm text-bone/85 transition-colors hover:text-acid"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
