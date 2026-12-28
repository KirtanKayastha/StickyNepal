import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal, LinesReveal } from "../reveal";
import { ArtImage } from "../art-image";
import { formatNPR } from "@/lib/money";
import type { ProductDTO } from "@/lib/types";

export const BAND_POSTER_ORDER = [
  "pink-floyd-dark-collage",
  "pink-floyd-fantastic",
  "pink-floyd-psychedelic",
  "pink-floyd-zine-wall",
  "pink-floyd-street"
];

export function sortBandPosters(products: ProductDTO[]): ProductDTO[] {
  const map = new Map(products.map((p) => [p.slug, p]));
  const ordered = BAND_POSTER_ORDER.map((slug) => map.get(slug)).filter((p): p is ProductDTO => Boolean(p));
  const rest = products.filter((p) => !BAND_POSTER_ORDER.includes(p.slug));
  return [...ordered, ...rest];
}

export function BandPosters({ products }: { products: ProductDTO[] }) {
  const posters = sortBandPosters(products);
  if (posters.length === 0) return null;

  return (
    <section
      id="band-posters"
      aria-labelledby="band-posters-heading"
      className="relative overflow-hidden border-b border-line bg-[#0C0912] py-20 sm:py-28"
    >
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-35" />
      <div className="pointer-events-none absolute -left-32 top-24 h-[460px] w-[460px] rounded-full bg-violet/25 blur-[120px]" />
      <div className="bg-halftone pointer-events-none absolute inset-0 text-bone/[0.035]" />

      <div className="container-x relative">
        <div className="grid gap-7 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow mb-5 flex items-center gap-2">
              <span className="h-1.5 w-6 bg-violet" /> (04) — Band posters / The bootleg wall
            </p>
            <LinesReveal
              as="h2"
              id="band-posters-heading"
              lines={[
                <span key="l1" className="block">The bootleg</span>,
                <span key="l2" className="block"><span className="text-outline">wall.</span></span>
              ]}
              className="font-display text-[clamp(3.3rem,8.4vw,7.8rem)] uppercase leading-[0.84] tracking-[0.01em] text-bone"
            />
          </div>
          <Reveal delay={0.12} className="lg:col-span-4 lg:pb-2">
            <p className="text-[15px] leading-relaxed text-ash">
              A new shelf for the music-obsessed: unofficial, fan-made tribute posters for the walls that worship
              sound. Printed to order in small runs, rolled in rigid tubes — final pricing to be announced (TBA).
            </p>
            <Link
              href="/shop?category=band-posters"
              className="btn-outline group mt-5 !py-3.5 !text-[14px]"
            >
              Shop all {posters.length} band posters
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 sm:gap-y-12 lg:mt-16 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-14">
          {posters.map((p, i) => (
            <Reveal
              key={p.id}
              delay={0.05 * (i % 3)}
              y={32}
              className={i % 3 === 1 ? "lg:mt-12" : ""}
            >
              <Link href={`/product/${p.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden border border-line bg-[#0F0B15] p-3 shadow-[0_24px_50px_rgba(0,0,0,0.45)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:border-acid/60 sm:p-4">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(128,82,165,0.28)_0%,transparent_66%)]" />
                  <div className="bg-grid-fine pointer-events-none absolute inset-0 opacity-40" />
                  <div className="relative h-full w-full">
                    <ArtImage
                      src={p.images[0]?.url ?? ""}
                      alt={p.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.65)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
                    />
                  </div>
                  <span className="pointer-events-none absolute left-3 top-3 z-10 border border-bone/25 bg-ink/70 px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-bone backdrop-blur sm:left-4 sm:top-4">
                    BP/{String(i + 1).padStart(2, "0")}
                  </span>
                  {p.isNew && (
                    <span className="pointer-events-none absolute right-3 top-3 z-10 bg-acid px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-ink sm:right-4 sm:top-4">
                      New
                    </span>
                  )}
                  <span className="tape pointer-events-none absolute -top-0.5 left-1/2 z-10 h-5 w-16 -translate-x-1/2 -rotate-2 opacity-80" />
                </div>

                <div className="mt-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ash">
                      Band poster · A3 / A2
                    </p>
                    <h3 className="mt-1 font-condensed text-[19px] font-bold uppercase leading-[1.04] tracking-[0.04em] text-bone transition-colors group-hover:text-acid sm:text-[22px]">
                      {p.name}
                    </h3>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={
                        p.priceTba || p.minPricePaisa == null
                          ? "font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-lilac sm:text-[11px]"
                          : "font-mono text-[11px] font-bold text-bone sm:text-[12px]"
                      }
                    >
                      {p.priceTba || p.minPricePaisa == null ? "Price TBA" : formatNPR(p.minPricePaisa)}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-ash transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-acid" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-5 text-[12px] leading-relaxed text-ash sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl">
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-bone/75">A note on these prints:</span>{" "}
            all band posters are unofficial, fan-made tribute artwork. We&apos;re not affiliated with or endorsed by
            the bands. If you&apos;re a rights holder and want something taken down, email hello@stickynepal.com.
          </p>
          <Link
            href="/shop?category=band-posters"
            className="link-underline inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-acid"
          >
            View the whole series <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
