import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal, LinesReveal } from "../reveal";
import { ProductCard } from "../product-card";
import type { ProductDTO } from "@/lib/types";

// No explicit `fit` here on purpose: ProductCard picks contain for stickers, band stickers,
// badges and band posters (so mockups never get cropped) and cover for everything else.
const LAYOUT = [
  { wrap: "col-span-2 md:col-span-6", aspect: "aspect-[6/5]", sizes: "(max-width: 768px) 100vw, 50vw" },
  { wrap: "col-span-1 md:col-span-3", aspect: "aspect-square md:aspect-[3/4]", sizes: "(max-width: 768px) 50vw, 25vw" },
  { wrap: "col-span-1 md:col-span-3", aspect: "aspect-square md:aspect-[3/4]", sizes: "(max-width: 768px) 50vw, 25vw" },
  { wrap: "col-span-1 md:col-span-4", aspect: "aspect-square", sizes: "(max-width: 768px) 50vw, 33vw" },
  { wrap: "col-span-1 md:col-span-4", aspect: "aspect-square", sizes: "(max-width: 768px) 50vw, 33vw" },
  { wrap: "col-span-1 md:col-span-4", aspect: "aspect-square", sizes: "(max-width: 768px) 50vw, 33vw" }
];

export function FeaturedProducts({ products, productCount }: { products: ProductDTO[]; productCount?: number }) {
  const first = products.slice(0, 6);
  const wide = products[6];
  const last = products[7];

  return (
    <section id="fresh" aria-labelledby="fresh-heading" className="relative border-b border-line bg-ink py-20 sm:py-28">
      <div className="container-x">
        <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow mb-5 flex items-center gap-2">
              <span className="h-1.5 w-6 bg-acid" /> (02) — New drops / Featured
            </p>
            <LinesReveal
              as="h2"
              id="fresh-heading"
              lines={[
                <span key="l1" className="block">FRESH OFF</span>,
                <span key="l2" className="block">THE PRESS<span className="text-acid">.</span></span>
              ]}
              className="font-display text-[clamp(3.2rem,8.2vw,7.8rem)] uppercase leading-[0.84] tracking-[0.01em] text-bone"
            />
            <Reveal delay={0.12}>
              <p className="mt-5 max-w-md font-serif text-[22px] italic leading-snug text-ash sm:text-[25px]">
                New drops. Fresh designs. Waterproof, heat-resistant, all-weather — built to last.
              </p>
            </Reveal>
          </div>
          <Reveal delay={0.18} className="shrink-0 sm:pb-2">
            <Link href="/shop" className="btn-outline group">
              View all
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 md:mt-16 md:grid-cols-12 md:gap-y-14">
          {first.map((p, i) => {
            const l = LAYOUT[i];
            return (
              <Reveal key={p.id} className={l.wrap} delay={0.04 * (i % 3)} y={34}>
                <ProductCard product={p} aspectClass={l.aspect} sizes={l.sizes} priority={i === 0} />
              </Reveal>
            );
          })}

          {/* Row 3: wide feature + CTA tile + last product */}
          {wide && (
            <Reveal className="col-span-2 md:col-span-6" y={34}>
              <ProductCard product={wide} aspectClass="aspect-[16/10]" sizes="(max-width: 768px) 100vw, 50vw" />
            </Reveal>
          )}

          <Reveal className="col-span-1 md:col-span-3" delay={0.08} y={34}>
            <Link
              href="/shop"
              className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden border border-violet/60 bg-violet p-4 text-bone transition-colors duration-500 hover:bg-acid hover:text-ink sm:p-6"
            >
              <div className="bg-halftone pointer-events-none absolute inset-0 text-bone/20 transition-colors group-hover:text-ink/20" />
              <div className="relative flex items-start justify-between">
                <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-bone/80 group-hover:text-ink/70">
                  End of row / Keep going
                </span>
                <ArrowUpRight className="h-5 w-5 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
              </div>
              <div className="relative">
                <p className="font-display text-[clamp(2rem,3.3vw,3.1rem)] uppercase leading-[0.88]">
                  Not your
                  <br />
                  algorithm&apos;s
                  <br />
                  merch.
                </p>
                <span className="mt-5 inline-flex items-center gap-2 border-b-2 border-current pb-1 font-condensed text-[15px] font-bold uppercase tracking-[0.18em]">
                  View all
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                </span>
              </div>
              <div className="relative flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] opacity-75">
                <span>{productCount ?? "New"} pieces and counting</span>
                <span>✦</span>
              </div>
            </Link>
          </Reveal>

          {last && (
            <Reveal className="col-span-1 md:col-span-3" delay={0.1} y={34}>
              <ProductCard product={last} aspectClass="aspect-square" sizes="(max-width: 768px) 50vw, 25vw" />
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
