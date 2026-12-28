import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Star } from "lucide-react";
import { InfoHero } from "@/components/info/info-hero";
import { Reveal, LinesReveal } from "@/components/reveal";
import { LogoMark } from "@/components/logo";
import { ArtImage } from "@/components/art-image";
import { CATEGORY_COPY, CATEGORY_SLUGS, SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About — Independent Art from Kathmandu",
  description:
    "StickyNepal is an independent art and experimental merch label from Kathmandu, Nepal. Fan-made band stickers, original vinyl stickers, badges, streetwear, posters, wall murals and laptop wraps made for the creatively restless.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About StickyNepal — Art That Refuses to Sit Still",
    description: "Independent art and experimental merch from Kathmandu, Nepal. Stick it. Wear it. Live it.",
    url: "/about",
    images: [{ url: "/og/home.png", width: 1200, height: 630, alt: "StickyNepal" }]
  }
};

const VALUES = [
  {
    n: "01",
    title: "Independent, not accidental",
    copy: "Every piece starts here — sketched, argued over, redrawn and produced in small runs. We work with local printers, screen-printers and enamel makers wherever we can, and we'd rather sell out than water something down."
  },
  {
    n: "02",
    title: "Your space is a self-portrait",
    copy: "A laptop lid, a bedroom wall, a backpack, the café on the corner — these are the places you look at a hundred times a day. We make art for those places: bold enough to mean something, strange enough to keep you looking."
  },
  {
    n: "03",
    title: "No gatekeepers, no uniforms",
    copy: "StickyNepal isn't a tribe you have to audition for. It's a permission slip to decorate your world exactly how you want. Loud, quiet, weird, minimal — your rules."
  }
];

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About StickyNepal",
    url: `${SITE.url}/about`,
    primaryImageOfPage: `${SITE.url}/og/home.png`,
    description: "The story, values and people behind StickyNepal — an independent art and merch label from Kathmandu."
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <InfoHero
        label="About"
        code="ABT"
        eyebrow="About / The independent files"
        title={
          <>
            Art that refuses
            <br />
            <span className="text-outline">to sit still.</span>
          </>
        }
        description={
          <p>
            StickyNepal is an independent art and experimental merch label from Kathmandu, Nepal. We make fan-made
            band stickers, original stickers, pins, clothes, posters, wall murals and laptop wraps for people who think
            their surroundings should say something about them.
          </p>
        }
      />

      {/* Story */}
      <section className="relative overflow-hidden border-b border-line bg-ink py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5" y={30}>
            <div className="relative mx-auto max-w-[430px] lg:sticky lg:top-[100px]">
              <div className="pointer-events-none absolute -inset-8 rounded-full bg-violet/25 blur-[70px]" />
              <div className="relative rotate-[-2deg] overflow-hidden border border-line bg-[#0E0A14] p-6 shadow-[0_30px_60px_rgba(0,0,0,0.55)] sm:p-8">
                <div className="bg-grid-fine pointer-events-none absolute inset-0 opacity-50" />
                <div className="bg-halftone pointer-events-none absolute inset-0 text-bone/[0.07]" />
                <div className="relative flex flex-col items-center py-5 text-center">
                  <LogoMark size={210} className="drop-shadow-[0_18px_40px_rgba(0,0,0,0.6)]" />
                  <p className="mt-5 font-gothic text-[44px] leading-none text-bone">StickyNepal</p>
                  <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.28em] text-acid">
                    Independent art · Kathmandu · Est. 2026
                  </p>
                </div>
                <div className="relative mt-4 border-t border-line pt-4">
                  <p className="text-center font-serif text-[22px] italic leading-snug text-bone/85">
                    &ldquo;Your world. Your wall. Your rules.&rdquo;
                  </p>
                </div>
              </div>
              <div className="absolute -right-3 -top-4 rotate-[8deg] border-[4px] border-bone bg-bone p-1 shadow-xl sm:-right-6">
                <div className="relative h-[150px] w-[120px] overflow-hidden bg-ink">
                  <Image
                    src="/art/brand/david.jpg"
                    alt="Classical sculpture detail used in StickyNepal artwork"
                    fill
                    sizes="120px"
                    className="object-cover object-[50%_22%] grayscale contrast-110"
                  />
                </div>
              </div>
              <div className="absolute -bottom-5 -left-4 flex h-20 w-20 rotate-[-10deg] items-center justify-center rounded-full bg-acid shadow-xl">
                <Star className="h-8 w-8 fill-ink text-ink" />
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-7">
            <p className="eyebrow mb-5 flex items-center gap-2">
              <span className="h-1.5 w-6 bg-acid" /> (01) — Why we exist
            </p>
            <h2 className="font-display text-[clamp(2.8rem,5.6vw,5rem)] uppercase leading-[0.88] text-bone">
              Started with a blank wall
              <br />
              and a bad mood.
            </h2>
            <div className="mt-7 space-y-5 text-[16px] leading-[1.85] text-bone/80 sm:text-[17px]">
              <p className="font-serif text-[25px] italic leading-snug text-bone sm:text-[28px]">
                StickyNepal began with a simple irritation: everything around us looked the same.
              </p>
              <p>
                The same generic prints. The same minimalist templates. The same shops selling the same safe things
                with somebody else&apos;s idea of cool stamped on top. Kathmandu is one of the most visually loud,
                layered, strange and alive cities on earth — and none of that was showing up on our laptops, our
                jackets or our bedroom walls.
              </p>
              <p>
                So we started making our own. Photocopied punk posters and inked eyes at first, then die-cut
                stickers, fan-made band stickers, hard-enamel pins, heavyweight tees, archival posters, café wall
                murals and laptop wraps. We pulled from underground streetwear, 90s zines, psychedelic records,
                Japanese art magazines, old sculptures and late-night Kathmandu. The result became StickyNepal.
              </p>
              <p>
                We&apos;re still small, still independent, and still allergic to boring. Every design in this store
                is made for StickyNepal — original artwork or a clearly labelled fan-made tribute, never a stock file
                or a dropshipped template. When you buy something here, you&apos;re directly backing the people who
                drew it.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
              {[
                ["Base", "Kathmandu, Nepal"],
                ["Categories", "Seven / growing"],
                ["Model", "Independent"],
                ["Shipping", "All 7 provinces"]
              ].map(([k, v]) => (
                <div key={k} className="bg-coal p-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">{k}</p>
                  <p className="mt-1.5 font-condensed text-[18px] font-bold uppercase leading-tight tracking-[0.05em] text-bone">
                    {v}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="relative border-b border-line bg-[#0B0910] py-16 sm:py-24">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-35" />
        <div className="container-x relative">
          <p className="eyebrow mb-5 flex items-center gap-2">
            <span className="h-1.5 w-6 bg-violet" /> (02) — What we stand on
          </p>
          <LinesReveal
            as="h2"
            lines={[
              <span key="l1" className="block">Three rules we</span>,
              <span key="l2" className="block">actually <span className="text-acid">keep.</span></span>
            ]}
            className="font-display text-[clamp(2.8rem,6.6vw,6rem)] uppercase leading-[0.86] text-bone"
          />
          <div className="mt-10 border-t border-line">
            {VALUES.map((v, i) => (
              <Reveal key={v.n} delay={0.05 * i}>
                <div className="grid gap-4 border-b border-line py-7 sm:grid-cols-12 sm:gap-8 sm:py-9">
                  <div className="sm:col-span-2">
                    <span className="font-display text-[clamp(2.6rem,4vw,3.8rem)] leading-none text-violet">{v.n}</span>
                  </div>
                  <h3 className="font-display text-[clamp(1.8rem,3.1vw,2.8rem)] uppercase leading-[0.92] text-bone sm:col-span-5">
                    {v.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-ash sm:col-span-5">{v.copy}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* What we make */}
      <section className="border-b border-line bg-ink py-16 sm:py-24">
        <div className="container-x">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow mb-5 flex items-center gap-2">
                <span className="h-1.5 w-6 bg-acid" /> (03) — The output
              </p>
              <h2 className="font-display text-[clamp(2.8rem,6vw,5.4rem)] uppercase leading-[0.88] text-bone">
                Seven ways to <span className="text-outline">take up space.</span>
              </h2>
            </div>
            <Link href="/shop" className="btn-outline group shrink-0">
              Shop everything <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_SLUGS.map((slug, i) => {
              const c = CATEGORY_COPY[slug];
              const href = slug === "wallpapers" ? "/wallpapers" : `/shop?category=${slug}`;
              return (
                <Reveal key={slug} delay={0.04 * i}>
                  <Link
                    href={href}
                    className="group flex h-full flex-col overflow-hidden border border-line bg-coal transition-colors hover:border-acid/60"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-[#111]">
                      <ArtImage
                        src={c.image}
                        alt={c.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 20vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ash">{c.index} /</p>
                      <h3 className="mt-1 font-display text-[28px] uppercase leading-none text-bone transition-colors group-hover:text-acid">
                        {c.name}
                      </h3>
                      <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ash">{c.blurb}</p>
                      <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-bone/75 group-hover:text-acid">
                        Explore <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-ink py-16 sm:py-24">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet/20 blur-[120px]" />
        <div className="container-x relative text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-acid">Your world. Your wall. Your rules.</p>
          <h2 className="mx-auto mt-4 max-w-4xl font-display text-[clamp(3rem,7vw,6.4rem)] uppercase leading-[0.86] text-bone">
            Come make your stuff <span className="text-outline-acid">less boring.</span>
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-acid group">
              Explore the collection <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/contact" className="btn-outline">
              Work with us
            </Link>
          </div>
          <p className="mt-8 font-mono text-[9px] uppercase tracking-[0.16em] text-ash/60">
            Hero sculpture credit: George M. Groutas, CC BY 2.0 — see{" "}
            <Link href="/credits" className="text-bone/70 underline underline-offset-4 hover:text-acid">
              art credits
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
