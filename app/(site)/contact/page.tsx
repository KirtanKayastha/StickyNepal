import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, Instagram, Mail, MapPin, Music2, Facebook, MessageSquare } from "lucide-react";
import { InfoHero } from "@/components/info/info-hero";
import { ContactComposer } from "@/components/info/contact-composer";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact — Talk to StickyNepal",
  description:
    "Questions about an order, wholesale, custom commissions or collaborations? Contact StickyNepal in Kathmandu — email hello@stickynepal.com or DM on Instagram.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact StickyNepal",
    description: "Order help, wholesale, commissions and collabs. We reply within 2–3 working days.",
    url: "/contact",
    images: [{ url: "/og/home.png", width: 1200, height: 630, alt: "StickyNepal" }]
  }
};

const CHANNELS = [
  {
    icon: Mail,
    label: "Email",
    value: "hello@stickynepal.com",
    note: "Best for order help, wholesale and anything with attachments.",
    href: "mailto:hello@stickynepal.com",
    cta: "Write an email"
  },
  {
    icon: Instagram,
    label: "Instagram DM",
    value: "@stickynepal",
    note: "Quick questions, collabs, or showing us where you stuck your stickers.",
    href: SITE.instagram,
    cta: "Open Instagram"
  },
  {
    icon: Clock,
    label: "Response time",
    value: "2–3 working days",
    note: "Usually faster. Orders with a clear order number get sorted first.",
    href: null,
    cta: null
  },
  {
    icon: MapPin,
    label: "Studio",
    value: "Kathmandu, Nepal",
    note: "No walk-in shopfront yet. Studio pickups and visits by appointment only.",
    href: null,
    cta: null
  }
];

export default function ContactPage() {
  return (
    <>
      <InfoHero
        label="Contact"
        code="HI"
        eyebrow="Contact / Open channel"
        title={
          <>
            Say hi. Ask us
            <br />
            <span className="text-outline">anything.</span>
          </>
        }
        description={
          <p>
            Order gone sideways? Need 200 pins for your shop? Want to commission a poster for your gig? Or just want
            to tell us what to draw next? Pick a channel — we actually read everything.
          </p>
        }
      />

      <section className="relative overflow-hidden bg-ink py-14 sm:py-20">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-35" />
        <div className="container-x relative grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="eyebrow mb-5 flex items-center gap-2">
              <span className="h-1.5 w-6 bg-acid" /> (01) — Reach us directly
            </p>
            <h2 className="font-display text-[clamp(2.6rem,5vw,4.6rem)] uppercase leading-[0.88] text-bone">
              Real people.
              <br />
              <span className="text-outline">No ticket bots.</span>
            </h2>

            <ul className="mt-8 border-t border-line">
              {CHANNELS.map((c) => (
                <li key={c.label} className="border-b border-line py-5">
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-coal text-acid">
                      <c.icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">{c.label}</p>
                      <p className="mt-1 break-words font-condensed text-[21px] font-bold uppercase leading-tight tracking-[0.05em] text-bone">
                        {c.value}
                      </p>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-ash">{c.note}</p>
                      {c.href && c.cta && (
                        <a
                          href={c.href}
                          target={c.href.startsWith("http") ? "_blank" : undefined}
                          rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="link-underline mt-2.5 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-acid"
                        >
                          {c.cta} <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href={SITE.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-bone/75 transition-colors hover:text-acid"
              >
                <Music2 className="h-4 w-4" /> TikTok <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={SITE.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-bone/75 transition-colors hover:text-acid"
              >
                <Facebook className="h-4 w-4" /> Facebook <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <Link
                href="/faqs"
                className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-bone/75 transition-colors hover:text-acid"
              >
                <MessageSquare className="h-4 w-4" /> Read FAQs first
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactComposer />

            <div className="mt-5 grid gap-3 border border-line bg-[#0D0B14] p-5 sm:grid-cols-2 sm:p-6">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-acid">Order help checklist</p>
                <ul className="mt-3 space-y-1.5 text-[13px] leading-relaxed text-ash">
                  <li>• Your order number (starts with SN-)</li>
                  <li>• The email or phone used at checkout</li>
                  <li>• A clear description (or photo) of the issue</li>
                </ul>
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-acid">Wholesale &amp; collabs</p>
                <p className="mt-3 text-[13px] leading-relaxed text-ash">
                  Tell us your shop / project, city, rough quantities and timeline. We&apos;ll come back with minimums,
                  pricing and honest lead times. Custom artwork commissions are quoted per project.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
