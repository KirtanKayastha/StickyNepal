import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Logo, LogoMark } from "./logo";
import { NewsletterForm } from "./newsletter-form";
import { SITE } from "@/lib/constants";

const shopLinks = [
  { label: "Band Stickers", href: "/shop?category=band-stickers" },
  { label: "Stickers", href: "/shop?category=stickers" },
  { label: "Badges", href: "/shop?category=badges" },
  { label: "Merch", href: "/shop?category=merch" },
  { label: "Posters", href: "/shop?category=posters" },
  { label: "Band Posters", href: "/shop?category=band-posters" },
  { label: "Wallpapers", href: "/wallpapers" }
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
        <div className="container-x grid gap-10 py-16 lg:grid-cols-12 lg:gap-8 lg:py-24">
          <div className="lg:col-span-6">
            <p className="eyebrow mb-5 flex items-center gap-2">
              <span className="h-1.5 w-1.5 bg-acid" /> Newsletter / No spam, just drops
            </p>
            <h2
              id="newsletter-heading"
              className="font-display text-[clamp(3.6rem,8.6vw,8.2rem)] uppercase leading-[0.84] tracking-[0.01em] text-bone"
            >
              GET STUCK
              <span className="text-acid"> IN.</span>
            </h2>
          </div>
          <div className="flex flex-col justify-end lg:col-span-6 lg:pl-10">
            <p className="max-w-xl text-[15px] leading-relaxed text-ash sm:text-base">
              Be the first to know about new drops, exclusive designs, and limited collections. Drop your email and
              we&apos;ll only shout when it actually matters.
            </p>
            <div className="mt-6">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </section>

      {/* Link columns */}
      <section className="border-b border-line">
        <div className="container-x grid grid-cols-2 gap-x-6 gap-y-12 py-14 md:grid-cols-12">
          <div className="col-span-2 md:col-span-5">
            <div className="flex items-center gap-4">
              <LogoMark size={66} />
              <div>
                <Logo />
              </div>
            </div>
            <p className="mt-6 max-w-sm font-serif text-[22px] italic leading-snug text-bone/90">
              Stick it. Wear it. Live it.
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ash">
              Independent art and experimental merch, made in Kathmandu for people who refuse to let their surroundings
              be boring.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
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

          <FooterColumn title="Shop" links={shopLinks} className="md:col-span-2" />
          <FooterColumn title="Explore" links={exploreLinks} className="md:col-span-2" />
          <FooterColumn title="Help" links={helpLinks} className="md:col-span-3" />
        </div>
      </section>

      {/* Giant wordmark */}
      <div className="pointer-events-none select-none overflow-hidden border-b border-line py-2">
        <div className="container-x">
          <p
            aria-hidden="true"
            className="whitespace-nowrap font-gothic text-[clamp(4.6rem,16.4vw,16.8rem)] leading-[0.82] text-bone/[0.08]"
          >
            StickyNepal
          </p>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="container-x flex flex-col gap-3 py-6 font-mono text-[10px] uppercase tracking-[0.16em] text-ash sm:flex-row sm:items-center sm:justify-between">
        <p className="text-bone/75">© StickyNepal — Made for the creatively restless.</p>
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
      <h3 className="mb-5 font-mono text-[10px] uppercase tracking-[0.24em] text-ash">{title}</h3>
      <ul className="space-y-3">
        {links.map((l) => (
          <li key={l.href + l.label}>
            <Link
              href={l.href}
              className="link-underline font-condensed text-[17px] font-semibold uppercase tracking-[0.08em] text-bone/85 transition-colors hover:text-acid"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
