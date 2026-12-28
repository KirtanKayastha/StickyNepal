import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Layers, Package, Ruler, Sparkles } from "lucide-react";
import { getAllActiveProducts } from "@/lib/products";
import { formatNPR } from "@/lib/money";
import { SITE } from "@/lib/constants";
import { ArtImage } from "@/components/art-image";
import { Reveal, LinesReveal } from "@/components/reveal";
import type { ProductDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wallpapers — Large-Format Café & Studio Wall Murals",
  description:
    "Peel-and-stick wall murals by StickyNepal. Large-format psychedelic eyes, glitch art and midnight geometry for cafés, studios and bedrooms. 2 × 4 ft panels or 4 × 4 ft sets, printed to order and shipped across Nepal.",
  alternates: { canonical: "/wallpapers" },
  openGraph: {
    title: "Wallpapers — Large-Format Wall Murals by StickyNepal",
    description:
      "Physical, peel-and-stick wall murals for cafés, studios and bedrooms. 2 × 4 ft panels or 4 × 4 ft sets, shipped rolled across Nepal.",
    url: "/wallpapers",
    images: [
      {
        url: "/art/wallpapers/purple-dimension-scene.png",
        width: 1400,
        height: 1680,
        alt: "Purple Dimension wall mural in a café by StickyNepal"
      }
    ]
  }
};

const ORDER = [
  "third-eye-temple-wallpaper",
  "purple-dimension-wallpaper",
  "glitch-arcade-wallpaper",
  "midnight-geometry-wallpaper"
];

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-line/70 py-2.5 last:border-b-0">
      <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-ash">{label}</span>
      <span className="text-right text-[13px] leading-snug text-bone/85">{value}</span>
    </div>
  );
}

export default async function WallpapersPage() {
  const all = await getAllActiveProducts();
  const categoryProducts = all.filter((p) => p.category.slug === "wallpapers");
  const ordered = ORDER.map((slug) => all.find((p) => p.slug === slug)).filter((p): p is ProductDTO => Boolean(p));
  const wallpapers = ordered.length > 0 ? ordered : categoryProducts;
  const feature = wallpapers[0];
  const others = wallpapers.slice(1);
  // Murals are priced TBA for now, so only compute a "from" price if at least one has a real price.
  const pricedMurals = wallpapers.map((p) => p.minPricePaisa).filter((v): v is number => v != null);
  const lowestPrice = pricedMurals.length ? Math.min(...pricedMurals) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Wallpapers — StickyNepal",
    url: `${SITE.url}/wallpapers`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: wallpapers.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE.url}/product/${p.slug}`,
        name: p.name
      }))
    }
  };

  if (!feature) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="font-display text-5xl uppercase text-bone">Wall murals coming soon.</h1>
        <Link href="/shop" className="btn-acid mt-8">
          Back to the shop <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-[#0A0810]">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -left-40 top-0 h-[480px] w-[480px] rounded-full bg-violet/25 blur-[120px]" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-[420px] w-[420px] rounded-full bg-acid/[0.06] blur-[110px]" />

        <div className="container-x relative py-8 sm:py-12 lg:py-16">
          <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
            <Link href="/" className="transition-colors hover:text-acid">
              Home
            </Link>
            <span>/</span>
            <span className="text-bone">Wallpapers</span>
          </nav>

          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-6">
              <p className="eyebrow mb-5 flex items-center gap-2">
                <span className="h-1.5 w-6 bg-acid" /> Wall series / 06 — Full-wall art
              </p>
              <h1 className="font-display text-[clamp(3.3rem,7.6vw,7.4rem)] uppercase leading-[0.84] tracking-[0.01em] text-bone">
                Walls with
                <br />
                a pulse
                <br />
                <span className="text-outline-acid">for your space.</span>
              </h1>
              <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-ash sm:text-[17px]">
                Real wallpapers, not screen downloads. Large-format peel-and-stick murals built for café corners,
                studio walls, gaming setups and bedrooms that deserve more than a bare coat of paint. Printed to order
                in Kathmandu, shipped rolled to your door anywhere in Nepal.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                <span className="chip !border-bone/25"><Ruler className="h-3.5 w-3.5 text-acid" /> 2 × 4 ft panels</span>
                <span className="chip !border-bone/25"><Layers className="h-3.5 w-3.5 text-acid" /> 4 × 4 ft two-panel sets</span>
                <span className="chip !border-bone/25">Peel &amp; stick · removable</span>
                <span className="chip !border-lilac/50 !text-lilac" data-price-tba="true">
                  {lowestPrice != null ? `From ${formatNPR(lowestPrice)}` : "Price TBA — to be announced"}
                </span>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href={`/product/${feature.slug}`} className="btn-acid group !px-7 !py-[18px]">
                  Shop the Third Eye Temple mural
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="#all-murals"
                  className="group inline-flex items-center gap-2 border-b border-bone/35 pb-1 font-condensed text-[15px] font-bold uppercase tracking-[0.18em] text-bone transition-colors hover:border-acid hover:text-acid"
                >
                  See all {wallpapers.length} designs
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <Reveal y={26}>
                <div className="relative mx-auto max-w-[560px]">
                  <div className="absolute inset-[-12%] rounded-full bg-[radial-gradient(circle_at_55%_45%,rgba(128,82,165,0.55)_0%,rgba(128,82,165,0)_68%)]" />
                  <Link
                    href={`/product/${feature.slug}`}
                    className="group relative z-10 block overflow-hidden border border-line bg-coal shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden">
                      <ArtImage
                        src={feature.images[0]?.url ?? "/art/wallpapers/third-eye-temple-scene.png"}
                        alt={feature.images[0]?.alt || `${feature.name} in a café setting`}
                        fill
                        priority
                        sizes="(max-width: 1024px) 90vw, 560px"
                        className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.03]"
                      />
                    </div>
                  </Link>
                  <div className="absolute -left-2 top-[-18px] z-20 -rotate-6 border border-acid bg-acid px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-ink shadow-xl sm:-left-5">
                    SN/WP-003 — Printed &amp; shipped
                  </div>
                  <span className="absolute -bottom-7 right-[18%] z-20 hidden font-mono text-[10px] uppercase tracking-[0.22em] text-bone/55 sm:block">
                    Peel · Align · Smooth
                  </span>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Feature mural */}
      <section className="scroll-mt-24 border-b border-line bg-ink py-16 sm:py-20 lg:py-24">
        <div className="container-x">
          <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow mb-4 flex items-center gap-2">
                <span className="h-1.5 w-6 bg-violet" /> (01) — The centrepiece
              </p>
              <LinesReveal
                as="h2"
                lines={[
                  <span key="l1" className="block">
                    MAKE A ROOM<span className="text-acid">.</span>
                  </span>
                ]}
                className="font-display text-[clamp(2.8rem,6vw,5.4rem)] uppercase leading-[0.88] text-bone"
              />
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-ash md:pb-1 md:text-right">
              Our most requested design as a full wall piece. One panel for a tight corner, two panels for a proper
              feature wall behind a table, bed or counter.
            </p>
          </div>

          <Reveal>
            <div className="group grid gap-8 overflow-hidden border border-line bg-[#0F0B16] p-5 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-10">
              <div className="relative lg:col-span-7">
                <div className="pointer-events-none absolute inset-[8%] rounded-full bg-violet/30 blur-[80px]" />
                <Link
                  href={`/product/${feature.slug}`}
                  className="relative z-10 block overflow-hidden border border-line"
                >
                  <div className="relative aspect-[4/5] w-full">
                    <ArtImage
                      src={feature.images[0]?.url ?? ""}
                      alt={feature.images[0]?.alt || feature.name}
                      fill
                      sizes="(max-width: 1024px) 90vw, 620px"
                      className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>
              </div>
              <div className="lg:col-span-5">
                <div className="flex items-center gap-3">
                  <span className="bg-acid px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-ink">
                    {feature.isBestSeller ? "Best seller" : "Feature mural"}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">No. 03</span>
                </div>
                <h3 className="mt-4 font-display text-[clamp(2.8rem,4.8vw,4.6rem)] uppercase leading-[0.86] text-bone">
                  {feature.name}
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-ash">{feature.shortDescription}</p>

                <div className="mt-5">
                  <SpecRow label="Sizes" value="2 × 4 ft panel or 4 × 4 ft two-panel set" />
                  <SpecRow label="Material" value="Heavyweight peel & stick vinyl, matte laminate" />
                  <SpecRow label="Finish" value="Matte, wipe-clean, low-glare" />
                  <SpecRow label="Weatherproof" value="Waterproof, heat-resistant — humidity and weather swings won't lift or fade it" />
                  <SpecRow label="Packaging" value="Rolled in a rigid protective tube" />
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <Link href={`/product/${feature.slug}`} className="btn-acid h-[50px] !px-6 !py-0 text-[14px]">
                    {feature.priceTba || feature.minPricePaisa == null ? "View sizes & details" : "View sizes & buy"}{" "}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <span
                    className={
                      feature.priceTba || feature.minPricePaisa == null
                        ? "font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-lilac"
                        : "font-mono text-[15px] font-bold text-bone"
                    }
                  >
                    {feature.priceTba || feature.minPricePaisa == null
                      ? "Price TBA"
                      : `From ${formatNPR(feature.minPricePaisa)}`}
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* All murals */}
      <section id="all-murals" className="scroll-mt-24 border-b border-line bg-ink py-16 sm:py-20 lg:py-24">
        <div className="container-x">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow mb-4 flex items-center gap-2">
                <span className="h-1.5 w-6 bg-acid" /> (02) — The full wall series
              </p>
              <h2 className="font-display text-[clamp(2.8rem,6vw,5.4rem)] uppercase leading-[0.88] text-bone">
                Pick a new <span className="text-outline">dimension.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-ash md:text-right">
              Every mural is printed to order on demand. Choose your size, pick your design, and we&apos;ll roll it,
              pack it and send it across Nepal.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((p, i) => (
              <Reveal key={p.id} delay={0.06 * i} y={28} className="h-full">
                <Link
                  href={`/product/${p.slug}`}
                  className="group flex h-full flex-col overflow-hidden border border-line bg-[#0D0B14] transition-colors duration-500 hover:border-acid/60"
                >
                  <div className="relative overflow-hidden border-b border-line bg-coal">
                    <div className="relative aspect-[4/5] w-full">
                      <ArtImage
                        src={p.images[0]?.url ?? ""}
                        alt={p.images[0]?.alt || p.name}
                        fill
                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 24vw"
                        className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="absolute left-4 top-4 z-20 flex flex-col gap-1.5">
                      {p.isNew && (
                        <span className="bg-acid px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-ink">
                          New
                        </span>
                      )}
                      {p.isBestSeller && (
                        <span className="bg-bone px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-ink">
                          Best Seller
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">
                        {p.sku} · Wall mural
                      </p>
                      <span
                        className={
                          p.priceTba || p.minPricePaisa == null
                            ? "shrink-0 border border-lilac/50 bg-lilac/10 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-lilac"
                            : "shrink-0 border border-acid/50 bg-acid/10 px-2 py-1 font-mono text-[10px] font-bold text-acid"
                        }
                      >
                        {p.priceTba || p.minPricePaisa == null ? "Price TBA" : `From ${formatNPR(p.minPricePaisa)}`}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-[clamp(1.7rem,2.4vw,2.2rem)] uppercase leading-[0.92] text-bone transition-colors group-hover:text-acid">
                      {p.name}
                    </h3>
                    <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-ash">{p.shortDescription}</p>
                    <div className="mt-auto flex items-center justify-between border-t border-line pt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-ash">
                      <span>2 × 4 ft · 4 × 4 ft</span>
                      <span className="inline-flex items-center gap-1.5 text-bone transition-colors group-hover:text-acid">
                        Choose size <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works strip + cross-sell */}
      <section className="bg-ink py-14 sm:py-16">
        <div className="container-x">
          <div className="grid gap-0 border border-line bg-coal md:grid-cols-3">
            {[
              {
                n: "01",
                t: "Peel, align, smooth",
                c: "Air-release peel-and-stick vinyl goes onto smooth painted walls, glass, metal or laminate. The waterproof, heat-resistant laminate wipes clean, and sun, humidity or weather swings won't peel or fade it. Reposition while you line up each panel; it comes off clean when you move out."
              },
              {
                n: "02",
                t: "Two sizes, printed to order",
                c: "Single panels are 2 × 4 ft (60 × 120 cm). Two-panel sets combine to a 4 × 4 ft (120 × 120 cm) feature. Fresh paint should cure for 2–3 weeks before applying."
              },
              {
                n: "03",
                t: "Rolled, tracked, shipped",
                c: "Every mural is printed to order in Kathmandu and dispatched within 4–6 working days in a rigid protective tube. Free shipping on orders over Rs. 2,500."
              }
            ].map((step, i) => (
              <div key={step.n} className={`p-5 sm:p-6 ${i > 0 ? "border-t border-line md:border-l md:border-t-0" : ""}`}>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-acid">{step.n} /</p>
                <h3 className="mt-2 flex items-center gap-2 font-condensed text-[21px] font-bold uppercase tracking-[0.05em] text-bone">
                  {i === 0 && <Check className="h-4 w-4 text-acid" />}
                  {i === 1 && <Ruler className="h-4 w-4 text-acid" />}
                  {i === 2 && <Package className="h-4 w-4 text-acid" />}
                  {step.t}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ash">{step.c}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-4 border border-line bg-[#0E0A14] px-5 py-6 sm:flex-row sm:px-8">
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden border border-line">
                <ArtImage src="/art/products/third-eye-laptop-wrap-1.svg" alt="" fill sizes="64px" className="object-cover" />
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-acid">
                  <Sparkles className="mr-1 inline h-3 w-3" /> Match your setup
                </p>
                <p className="mt-1 font-condensed text-[21px] font-bold uppercase leading-none tracking-[0.05em] text-bone">
                  Same energy, smaller scale: laptop wraps &amp; posters.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Link href="/shop?category=merch" className="btn-acid group">
                Shop laptop wraps <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/shop?category=posters" className="btn-outline group">
                Shop posters <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
