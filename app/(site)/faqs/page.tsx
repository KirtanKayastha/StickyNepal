import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageSquare } from "lucide-react";
import { InfoHero } from "@/components/info/info-hero";
import { FaqAccordion } from "@/components/info/faq-accordion";

export const metadata: Metadata = {
  title: "FAQs — Orders, Shipping, Sizing & Band Stickers",
  description:
    "Answers to common questions about StickyNepal orders, shipping across Nepal, Cash on Delivery, payments, sizing, poster packaging, band stickers and wall mural installation.",
  alternates: { canonical: "/faqs" },
  openGraph: {
    title: "StickyNepal — FAQs",
    description: "Everything you wanted to know about orders, shipping, sizing, payments, band stickers and wall murals.",
    url: "/faqs",
    images: [{ url: "/og/home.png", width: 1200, height: 630, alt: "StickyNepal" }]
  }
};

export default function FaqsPage() {
  return (
    <>
      <InfoHero
        label="FAQs"
        code="?"
        eyebrow="Help / Frequently asked questions"
        title={
          <>
            You asked.
            <br />
            <span className="text-outline">We answered.</span>
          </>
        }
        description={
          <p>
            Shipping, sizing, payments, band stickers, wall murals, returns, wholesale — it&apos;s all here. If your
            question isn&apos;t, the contact page is one click away.
          </p>
        }
        accent="acid"
      />

      <section className="relative overflow-hidden bg-ink py-14 sm:py-20">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="container-x relative grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <FaqAccordion />
          </div>
          <aside className="lg:col-span-4">
            <div className="space-y-4 lg:sticky lg:top-[100px]">
              <div className="border border-line bg-coal p-6">
                <MessageSquare className="h-5 w-5 text-acid" />
                <h2 className="mt-4 font-display text-[32px] uppercase leading-[0.9] text-bone">
                  Still stuck?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ash">
                  Send us the details and we&apos;ll get back to you within 2–3 working days — usually sooner.
                </p>
                <Link href="/contact" className="btn-acid mt-5 w-full">
                  Contact us <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="border border-line bg-coal p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-acid">Useful pages</p>
                <ul className="mt-3 space-y-2.5">
                  {[
                    { label: "Shipping rates & timelines", href: "/shipping" },
                    { label: "Wallpapers — café wall murals", href: "/wallpapers" },
                    { label: "Band stickers — the flagship line", href: "/shop?category=band-stickers" },
                    { label: "Find your order link", href: "/account" },
                    { label: "Artwork & image credits", href: "/credits" }
                  ].map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="link-underline inline-flex items-center gap-1.5 font-condensed text-[16px] font-semibold uppercase tracking-[0.08em] text-bone/80 hover:text-acid"
                      >
                        {l.label} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative overflow-hidden border border-violet/50 bg-violet/15 p-6">
                <div className="bg-halftone pointer-events-none absolute -right-5 -top-5 h-28 w-28 text-bone/15" />
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-acid">Heads up</p>
                <p className="mt-2 font-serif text-[21px] italic leading-snug text-bone/90">
                  eSewa and Khalti aren&apos;t connected yet. We&apos;d rather tell you straight than fake a payment
                  screen.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
