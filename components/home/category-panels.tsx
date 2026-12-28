import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal, LinesReveal } from "../reveal";
import { ArtImage } from "../art-image";
import { CATEGORY_COPY } from "@/lib/constants";

function ArrowBadge({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center border transition-all duration-500 group-hover:rotate-[-8deg] ${
        dark
          ? "border-ink/70 text-ink group-hover:border-ink group-hover:bg-ink group-hover:text-acid"
          : "border-bone/40 text-bone group-hover:border-acid group-hover:bg-acid group-hover:text-ink"
      }`}
    >
      <ArrowRight className="h-5 w-5 transition-transform duration-500 group-hover:translate-x-0.5" />
    </span>
  );
}

const FLAGSHIP_STICKERS = [
  {
    src: "/art/band-stickers/pink-floyd-prism-sticker-1.png",
    alt: "Pink Floyd Prism matte vinyl sticker mockup",
    className: "left-0 top-[8%] z-10 w-[42%] -rotate-[8deg] group-hover:-rotate-[5deg]",
    sizes: "(max-width: 768px) 40vw, 22vw"
  },
  {
    src: "/art/band-stickers/pink-floyd-psychedelic-sticker-1.png",
    alt: "Pink Floyd Psychedelic Collage sticker mockup",
    className: "left-[29%] top-[22%] z-20 w-[40%] rotate-[4deg] group-hover:rotate-[1deg]",
    sizes: "(max-width: 768px) 38vw, 20vw"
  },
  {
    src: "/art/band-stickers/pink-floyd-wall-sticker-1.png",
    alt: "Pink Floyd The Wall sticker mockup",
    className: "left-[61%] top-[2%] z-30 w-[37%] rotate-[9deg] group-hover:rotate-[5deg]",
    sizes: "(max-width: 768px) 35vw, 18vw"
  }
];

export function CategoryPanels() {
  return (
    <section id="categories" aria-labelledby="categories-heading" className="relative overflow-hidden border-b border-line bg-ink py-20 sm:py-28">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="container-x relative">
        <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-5 flex items-center gap-2">
              <span className="h-1.5 w-6 bg-violet" /> (01) — Shop by category
            </p>
            <LinesReveal
              as="h2"
              lines={[
                <span key="l1" className="block">PICK YOUR</span>,
                <span key="l2" className="block"><span className="text-outline">POISON.</span></span>
              ]}
              id="categories-heading"
              className="font-display text-[clamp(3.4rem,8.4vw,8rem)] uppercase leading-[0.84] tracking-[0.01em] text-bone"
            />
          </div>
          <Reveal delay={0.15} className="max-w-sm md:pb-2">
            <p className="text-[15px] leading-relaxed text-ash">
              Seven ways to make your corner of the world look less like everybody else&apos;s. Start with a band
              sticker. End up redecorating everything.
            </p>
            <Link
              href="/shop"
              className="group mt-4 inline-flex items-center gap-2 font-condensed text-[15px] font-bold uppercase tracking-[0.18em] text-acid transition-colors hover:text-bone"
            >
              Or see the whole collection
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5">
          {/* 01 · BAND STICKERS — the flagship line, full width */}
          <Reveal className="md:col-span-12" delay={0.05}>
            <Link
              href="/shop?category=band-stickers"
              className="group relative flex flex-col overflow-hidden border border-line bg-[#100C16] p-6 sm:p-8 md:min-h-[480px] md:justify-between"
            >
              <div className="pointer-events-none absolute -left-24 top-1/2 h-[460px] w-[460px] -translate-y-1/2 rounded-full bg-violet/35 blur-[80px] transition-all duration-700 group-hover:bg-violet/50" />
              <div className="pointer-events-none absolute -right-10 -top-24 h-[420px] w-[420px] rounded-full bg-acid/10 blur-[90px] transition-all duration-700 group-hover:bg-acid/20" />
              <div className="relative z-20 flex flex-wrap items-start justify-between gap-3">
                <p className="font-mono text-[9px] font-bold uppercase tracking-[0.24em] text-acid">
                  {CATEGORY_COPY["band-stickers"].kicker}
                </p>
                <span className="bg-acid px-2.5 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-ink">
                  Unofficial fan-made tributes
                </span>
              </div>

              <div className="relative z-20 mt-8 max-w-xl md:mt-0 md:max-w-[46%]">
                <span className="pointer-events-none absolute -left-2 -top-[4.6rem] hidden select-none font-display text-[7rem] leading-none text-bone/[0.06] transition-all duration-500 group-hover:text-acid/10 sm:block">
                  01
                </span>
                <h3 className="font-display text-[clamp(3.1rem,6.4vw,6.4rem)] uppercase leading-[0.82] text-bone transition-transform duration-500 group-hover:translate-x-1.5">
                  Band
                  <br />
                  <span className="text-acid">Stickers</span>
                </h3>
                <p className="mt-4 max-w-[340px] text-sm leading-relaxed text-ash">
                  {CATEGORY_COPY["band-stickers"].blurb}
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <ArrowBadge />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-bone/70 transition-colors group-hover:text-acid">
                    Slap on a legend
                  </span>
                </div>
                <p className="mt-5 font-mono text-[9px] uppercase leading-relaxed tracking-[0.18em] text-bone/50">
                  Die-cut vinyl · Waterproof · Heat-resistant · Weatherproof · Matte or holographic
                </p>
              </div>

              {/* fanned sticker wall */}
              <div className="relative mt-8 h-[240px] w-full sm:h-[300px] md:absolute md:right-[2%] md:top-1/2 md:mt-0 md:h-[86%] md:w-[50%] md:-translate-y-1/2">
                {FLAGSHIP_STICKERS.map((s) => (
                  <div
                    key={s.src}
                    className={`absolute aspect-square overflow-hidden border border-bone/15 bg-[#15121B] shadow-[0_28px_55px_rgba(0,0,0,0.7)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${s.className}`}
                  >
                    <ArtImage src={s.src} alt={s.alt} fill sizes={s.sizes} className="object-contain" />
                  </div>
                ))}
              </div>
            </Link>
          </Reveal>

          {/* 02 · STICKERS — copy top / left, art sits in its own column from lg up */}
          <Reveal className="h-full md:col-span-7" delay={0.05}>
            <Link
              href="/shop?category=stickers"
              className="group relative flex h-full flex-col overflow-hidden border border-line bg-[#100C16] p-6 sm:p-8 lg:min-h-[440px] lg:justify-between"
            >
              <div className="pointer-events-none absolute -right-16 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-violet/35 blur-[70px] transition-all duration-700 group-hover:bg-violet/50" />
              <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#100C16] via-[#100C16]/75 to-transparent lg:block" />
              <div className="relative z-20 flex items-start justify-between">
                <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-bone/65">
                  {CATEGORY_COPY.stickers.kicker}
                </p>
                <ArrowUpRight className="h-5 w-5 text-bone/40 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-acid" />
              </div>

              <div className="relative z-20 mt-6 max-w-[520px] lg:mt-0 lg:max-w-[43%] lg:pb-6">
                <span className="pointer-events-none absolute -left-2 -top-14 select-none font-display text-[5.5rem] leading-none text-bone/[0.06] transition-all duration-500 group-hover:text-acid/10 sm:text-[7rem]">
                  02
                </span>
                <h3 className="font-display text-[clamp(3rem,5.8vw,5.2rem)] uppercase leading-[0.84] text-bone transition-transform duration-500 group-hover:translate-x-1.5">
                  Stickers
                </h3>
                <p className="mt-4 max-w-[250px] text-sm leading-relaxed text-ash">{CATEGORY_COPY.stickers.blurb}</p>
                <div className="mt-6 flex items-center gap-3">
                  <ArrowBadge />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-bone/70 transition-colors group-hover:text-acid">
                    Shop stickers
                  </span>
                </div>
              </div>

              {/* art: below the copy on small screens, right column at lg+ */}
              <div className="relative z-10 mx-auto mt-8 aspect-square w-[80%] max-w-[440px] rotate-[5deg] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[1deg] group-hover:scale-[1.03] sm:w-[64%] lg:absolute lg:right-[-3%] lg:top-1/2 lg:mt-0 lg:w-[58%] lg:max-w-none lg:-translate-y-1/2">
                <ArtImage
                  src={CATEGORY_COPY.stickers.image}
                  alt="Third Eye die-cut vinyl sticker"
                  fill
                  sizes="(max-width: 1024px) 70vw, 38vw"
                  className="object-contain drop-shadow-[0_28px_50px_rgba(0,0,0,0.65)]"
                />
              </div>
              <span className="pointer-events-none absolute bottom-5 right-5 z-20 hidden font-mono text-[9px] uppercase tracking-[0.2em] text-bone/40 lg:block">
                Die-cut · Waterproof · Heat-resistant
              </span>
            </Link>
          </Reveal>

          {/* 03 · BADGES — copy on top, badge bleeds out of its own art zone */}
          <Reveal className="h-full md:col-span-5" delay={0.12}>
            <Link
              href="/shop?category=badges"
              className="group relative flex h-full flex-col overflow-hidden border border-ink/20 bg-acid p-6 text-ink sm:p-8"
            >
              <div className="bg-halftone pointer-events-none absolute inset-0 text-ink/15" />
              <div className="relative z-20 flex items-start justify-between">
                <p className="font-mono text-[9px] font-bold uppercase tracking-[0.24em] text-ink/65">
                  {CATEGORY_COPY.badges.kicker}
                </p>
                <ArrowUpRight className="h-5 w-5 text-ink/50 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ink" />
              </div>
              <div className="relative z-20 mt-5">
                <h3 className="font-display text-[clamp(2.9rem,5.2vw,4.6rem)] uppercase leading-[0.84] text-ink transition-transform duration-500 group-hover:translate-x-1.5">
                  Badges
                </h3>
                <p className="mt-3 max-w-[300px] text-sm font-medium leading-relaxed text-ink/75">
                  {CATEGORY_COPY.badges.blurb}
                </p>
              </div>

              {/* art zone — keeps the badge clear of the copy at every width */}
              <div className="relative z-10 mt-5 min-h-[210px] flex-1 sm:min-h-[230px]">
                <div className="pointer-events-none absolute left-[6%] top-[10%] h-8 w-8 rotate-12 text-ink opacity-0 transition-all duration-500 group-hover:rotate-45 group-hover:opacity-100">
                  <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
                    <path d="M20 0 L24 15 L40 20 L24 25 L20 40 L16 25 L0 20 L16 15 Z" />
                  </svg>
                </div>
                <div className="absolute -right-10 bottom-0 aspect-square h-full rotate-[-10deg] rounded-full border-[7px] border-ink bg-ink shadow-[0_30px_60px_rgba(0,0,0,0.4)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[-2deg] group-hover:scale-[1.05] sm:-right-14">
                  <div className="relative h-full w-full overflow-hidden rounded-full">
                    <ArtImage
                      src={CATEGORY_COPY.badges.image}
                      alt="Chaos Club hard enamel pin badge"
                      fill
                      sizes="(max-width: 768px) 60vw, 28vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="relative z-20 mt-6 flex items-center gap-3">
                <ArrowBadge dark />
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ink/80">
                  Pin something
                </span>
              </div>
            </Link>
          </Reveal>

          {/* 04 · MERCH — artwork on top, copy underneath (always readable) */}
          <Reveal className="h-full md:col-span-4" delay={0.05}>
            <Link
              href="/shop?category=merch"
              className="group relative flex h-full flex-col overflow-hidden border border-line bg-coal"
            >
              <div className="relative h-[250px] shrink-0 overflow-hidden sm:h-[280px] lg:h-[300px]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_36%,#3D2A58_0%,#16121C_58%,#0B0B0B_100%)]" />
                <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]">
                  <ArtImage
                    src={CATEGORY_COPY.merch.image}
                    alt="Experimental Art heavyweight hoodie"
                    fill
                    sizes="(max-width: 768px) 92vw, 30vw"
                    className="object-cover object-top"
                  />
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-coal to-transparent" />
                <p className="absolute left-6 top-6 z-10 font-mono text-[9px] uppercase tracking-[0.24em] text-bone/65 sm:left-7 sm:top-7">
                  {CATEGORY_COPY.merch.kicker}
                </p>
                <ArrowUpRight className="absolute right-6 top-6 z-10 h-5 w-5 text-bone/40 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-acid sm:right-7 sm:top-7" />
              </div>
              <div className="relative z-20 flex flex-1 flex-col justify-end p-6 pt-3 sm:p-7 sm:pt-3">
                <h3 className="font-display text-[clamp(2.9rem,4.4vw,4.1rem)] uppercase leading-[0.86] text-bone transition-transform duration-500 group-hover:translate-x-1.5">
                  Merch
                </h3>
                <p className="mt-3 max-w-[280px] text-sm leading-relaxed text-ash">{CATEGORY_COPY.merch.blurb}</p>
                <div className="mt-5 flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-bone/70 transition-colors group-hover:text-acid">
                    Wear the art
                  </span>
                  <ArrowBadge />
                </div>
              </div>
            </Link>
          </Reveal>

          {/* 05 · POSTERS — copy on top, poster framed inside its own art zone */}
          <Reveal className="h-full md:col-span-4" delay={0.12}>
            <Link
              href="/shop?category=posters"
              className="group relative flex h-full flex-col overflow-hidden border border-ink/20 bg-paper p-6 text-ink sm:p-7"
            >
              <div className="bg-halftone pointer-events-none absolute inset-0 text-ink/10" />
              <div className="relative z-20 flex items-start justify-between">
                <p className="font-mono text-[9px] font-bold uppercase tracking-[0.24em] text-ink/65">
                  {CATEGORY_COPY.posters.kicker}
                </p>
                <ArrowUpRight className="h-5 w-5 text-ink/50 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ink" />
              </div>
              <div className="relative z-20 mt-5">
                <h3 className="font-display text-[clamp(2.9rem,4.4vw,4.1rem)] uppercase leading-[0.86] text-ink transition-transform duration-500 group-hover:translate-x-1.5">
                  Posters
                </h3>
                <p className="mt-3 max-w-[240px] text-sm font-medium leading-relaxed text-ink/75">
                  {CATEGORY_COPY.posters.blurb}
                </p>
              </div>

              <div className="relative z-10 mt-5 min-h-[230px] flex-1 sm:min-h-[250px]">
                <div className="pointer-events-none absolute right-[-2.5rem] top-1/2 aspect-square w-[62%] -translate-y-1/2 rounded-full bg-violet/85 transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute left-1/2 top-1/2 aspect-[5/7] h-[94%] -translate-x-1/2 -translate-y-1/2 rotate-[5deg] overflow-hidden border-[6px] border-[#F0E8D8] bg-ink shadow-[0_26px_50px_rgba(0,0,0,0.45)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[1deg] group-hover:scale-[1.04]">
                  <ArtImage
                    src={CATEGORY_COPY.posters.image}
                    alt="The Third Eye art poster"
                    fill
                    sizes="(max-width: 768px) 50vw, 20vw"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="relative z-20 mt-6 flex items-center gap-3">
                <ArrowBadge dark />
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink/80">
                  Claim your wall
                </span>
              </div>
            </Link>
          </Reveal>

          {/* 06 · BAND POSTERS — copy on top, taped poster inside its own art zone */}
          <Reveal className="h-full md:col-span-4" delay={0.19}>
            <Link
              href="/shop?category=band-posters"
              className="group relative flex h-full flex-col overflow-hidden border border-line bg-[#0E0B13] p-6 sm:p-7"
            >
              <div className="pointer-events-none absolute -left-16 bottom-[-20%] h-72 w-72 rounded-full bg-violet/40 blur-[70px] transition-all duration-700 group-hover:bg-violet/55" />
              <div className="bg-grid-fine pointer-events-none absolute inset-0 opacity-40" />
              <div className="relative z-20 flex items-start justify-between">
                <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-bone/65">
                  {CATEGORY_COPY["band-posters"].kicker}
                </p>
                <ArrowUpRight className="h-5 w-5 text-bone/40 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-acid" />
              </div>
              <div className="relative z-20 mt-5">
                <h3 className="font-display text-[clamp(2.4rem,3.8vw,3.4rem)] uppercase leading-[0.86] text-bone transition-transform duration-500 group-hover:translate-x-1.5">
                  Band
                  <br />
                  Posters
                </h3>
                <p className="mt-3 max-w-[250px] text-sm leading-relaxed text-ash">
                  {CATEGORY_COPY["band-posters"].blurb}
                </p>
              </div>

              <div className="relative z-10 mt-5 min-h-[230px] flex-1 sm:min-h-[250px]">
                <div className="absolute left-1/2 top-1/2 aspect-[5/7] h-[94%] -translate-x-1/2 -translate-y-1/2 rotate-[4deg] overflow-hidden border border-bone/20 shadow-[0_26px_55px_rgba(0,0,0,0.7)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[1deg] group-hover:scale-[1.04]">
                  <ArtImage
                    src={CATEGORY_COPY["band-posters"].image}
                    alt="Pink Floyd psychedelic collage tribute poster"
                    fill
                    sizes="(max-width: 768px) 50vw, 20vw"
                    className="object-cover"
                  />
                  <span className="tape absolute -top-2 left-1/2 h-4 w-10 -translate-x-1/2 -rotate-2" aria-hidden="true" />
                </div>
              </div>

              <div className="relative z-20 mt-6 flex items-center gap-3">
                <ArrowBadge />
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone/70 transition-colors group-hover:text-acid">
                  Bootleg wall
                </span>
              </div>
            </Link>
          </Reveal>

          {/* 07 · WALLPAPERS — physical full-wall murals, full width */}
          <Reveal className="md:col-span-12" delay={0.05}>
            <Link
              href="/wallpapers"
              className="group relative flex min-h-[420px] flex-col justify-between overflow-hidden border border-line bg-[#0B0C16] p-6 sm:min-h-[420px] sm:p-8 md:min-h-[380px] lg:min-h-[420px]"
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_76%_40%,rgba(128,82,165,0.5)_0%,rgba(23,19,42,0.25)_45%,transparent_72%)]" />
              <div className="bg-grid-fine pointer-events-none absolute inset-0 opacity-50" />
              <div className="relative z-20 flex items-start justify-between gap-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-bone/65">
                  {CATEGORY_COPY.wallpapers.kicker}
                </p>
                <ArrowUpRight className="h-5 w-5 text-bone/40 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-acid" />
              </div>

              {/* café wall + flat panels */}
              <div className="relative mt-8 h-[240px] w-full sm:h-[280px] md:absolute md:right-[3%] md:top-1/2 md:mt-0 md:h-[84%] md:w-[46%] md:-translate-y-1/2">
                <div className="absolute right-0 top-0 aspect-[5/6] h-full rotate-[3deg] overflow-hidden border border-bone/25 shadow-[0_26px_55px_rgba(0,0,0,0.65)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[1deg] group-hover:scale-[1.03]">
                  <ArtImage
                    src={CATEGORY_COPY.wallpapers.image}
                    alt="Purple Dimension peel-and-stick wall mural in a café"
                    fill
                    sizes="(max-width: 768px) 60vw, 24vw"
                    className="object-cover"
                  />
                </div>
                <div className="absolute bottom-[4%] left-0 aspect-[5/6] w-[34%] -rotate-[6deg] overflow-hidden border border-bone/20 shadow-[0_22px_45px_rgba(0,0,0,0.75)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-[3deg] group-hover:-translate-y-1">
                  <ArtImage
                    src="/art/wallpapers/purple-dimension-panels.png"
                    alt="Purple Dimension wall mural flat printed panels"
                    fill
                    sizes="12vw"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="relative z-20 mt-8 max-w-xl md:mt-0 md:max-w-[48%]">
                <h3 className="font-display text-[clamp(2.9rem,5.6vw,5.4rem)] uppercase leading-[0.84] text-bone transition-transform duration-500 group-hover:translate-x-1.5">
                  Wall<span className="text-acid">papers</span>
                </h3>
                <p className="mt-3 max-w-[320px] text-sm leading-relaxed text-ash">{CATEGORY_COPY.wallpapers.blurb}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <ArrowBadge />
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone/70 transition-colors group-hover:text-acid">
                    Cover a wall
                  </span>
                  <span className="ml-auto bg-acid px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-ink">
                    Physical murals · Not downloads
                  </span>
                </div>
                <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.18em] text-bone/50">
                  Wipe-clean · Waterproof · Heat-resistant
                </p>
              </div>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
