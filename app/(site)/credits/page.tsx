import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { InfoHero } from "@/components/info/info-hero";

export const metadata: Metadata = {
  title: "Art & Image Credits",
  description:
    "Credits and licences for the original artwork, typefaces, icons and the credited classical sculpture photograph used in the StickyNepal website.",
  alternates: { canonical: "/credits" }
};

export default function CreditsPage() {
  return (
    <>
      <InfoHero
        label="Credits"
        code="©"
        eyebrow="Colophon / Give credit, always"
        title={
          <>
            Made by hand.
            <br />
            <span className="text-outline">Credited properly.</span>
          </>
        }
        description={
          <p>
            Almost everything you see on StickyNepal was drawn for this site from scratch. A few typefaces, icons and
            one classical sculpture photograph come from other generous people — here&apos;s the full credit list.
          </p>
        }
        accent="acid"
      />

      <section className="relative overflow-hidden bg-ink py-14 sm:py-20">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="container-x relative grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="border border-line bg-coal p-6 sm:p-8">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-acid">01 / Original artwork</p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] uppercase leading-[0.92] text-bone">
                Product art, stickers, posters &amp; wall murals
              </h2>
              <p className="mt-4 text-[15px] leading-[1.8] text-bone/80">
                All original product illustrations, sticker artwork, badge designs, garment and laptop-wrap mockups,
                poster compositions, wall mural scenes and decorative graphics (eyes, orbits, celestial marks,
                halftones, barcodes and collage elements) are work created for StickyNepal. They are generated as
                vector artwork and raster mockups from original code in this project and are © StickyNepal.
              </p>
              <p className="mt-3 text-[14px] leading-relaxed text-ash">
                The products shown are sample concepts for this store build — the store owner can edit, replace or
                remove any of them from the admin dashboard.
              </p>
            </div>

            <div className="border border-line bg-coal p-6 sm:p-8">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-acid">02 / Studio photograph</p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] uppercase leading-[0.92] text-bone">
                Michelangelo&apos;s David (detail)
              </h2>
              <p className="mt-4 text-[15px] leading-[1.8] text-bone/80">
                The studio page includes a cropped detail photograph of Michelangelo&apos;s <em>David</em>.
              </p>
              <ul className="mt-4 space-y-2 border-l-2 border-violet pl-4 text-[14px] leading-relaxed text-ash">
                <li>
                  <span className="text-bone/85">Title:</span> Michelangelo David crop.jpg
                </li>
                <li>
                  <span className="text-bone/85">Author:</span> George M. Groutas
                </li>
                <li>
                  <span className="text-bone/85">Licence:</span> Creative Commons Attribution 2.0 Generic (CC BY 2.0)
                </li>
                <li>
                  <span className="text-bone/85">Source:</span> Wikimedia Commons / Flickr
                </li>
                <li>
                  <span className="text-bone/85">Changes made:</span> cropped, desaturated, contrast-adjusted and
                  composited with texture overlays for the site.
                </li>
              </ul>
              <div className="mt-5 flex flex-wrap gap-4">
                <a
                  href="https://commons.wikimedia.org/wiki/File:Michelangelo_David_crop.jpg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-acid"
                >
                  Source file on Wikimedia Commons <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://creativecommons.org/licenses/by/2.0/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-acid"
                >
                  CC BY 2.0 licence text <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="border border-line bg-coal p-6 sm:p-8">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-acid">03 / Typefaces</p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] uppercase leading-[0.92] text-bone">
                Self-hosted typefaces
              </h2>
              <p className="mt-4 text-[15px] leading-[1.8] text-bone/80">
                Bundled locally with the site via <span className="font-mono text-[13px]">@fontsource</span> (no runtime
                requests to Google) under the SIL Open Font License:
              </p>
              <ul className="mt-4 grid gap-2 text-[14px] text-ash sm:grid-cols-2">
                <li><span className="text-bone/85">Pirata One</span> — gothic display wordmark</li>
                <li><span className="text-bone/85">Anton</span> — condensed display headlines</li>
                <li><span className="text-bone/85">Barlow Condensed</span> — navigation &amp; labels</li>
                <li><span className="text-bone/85">Space Grotesk</span> — body sans</li>
                <li><span className="text-bone/85">JetBrains Mono</span> — codes, prices, technical text</li>
                <li><span className="text-bone/85">Instrument Serif</span> — editorial italic accents</li>
              </ul>
            </div>

            <div className="border border-line bg-coal p-6 sm:p-8">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-acid">04 / Icons &amp; tech</p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] uppercase leading-[0.92] text-bone">
                Tools of the trade
              </h2>
              <ul className="mt-4 space-y-2 text-[14px] leading-relaxed text-ash">
                <li>
                  <span className="text-bone/85">Lucide Icons</span> — interface icons, ISC licence.
                </li>
                <li>
                  <span className="text-bone/85">Three.js, Next.js, React, Tailwind CSS, Framer Motion, Prisma, Zod</span> — open
                  source software used to build this store.
                </li>
                <li>
                  <span className="text-bone/85">Fontsource</span> — self-hosted open source typefaces (SIL OFL).
                </li>
              </ul>
            </div>

            <div className="border border-line bg-coal p-6 sm:p-8">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-acid">05 / Supplied artwork</p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] uppercase leading-[0.92] text-bone">
                Band poster &amp; band sticker series
              </h2>
              <p className="mt-4 text-[15px] leading-[1.8] text-bone/80">
                The following images were supplied by the store owner for use on this site:
              </p>
              <ul className="mt-4 space-y-2 text-[14px] leading-relaxed text-ash">
                <li>
                  <span className="text-bone/85">Pink Floyd tribute posters</span> — five unofficial, fan-made collage
                  and photo posters (Dark Collage, The Band Is Just Fantastic, Zine Wall, Psychedelic Tribute, London
                  Street).
                </li>
                <li>
                  <span className="text-bone/85">Band stickers</span> — the four collage stickers (Psychedelic
                  Collage, Dark Collage, Zine Wall, London Street) reuse those supplied collages as the sticker face
                  and wrap them in original StickyNepal mockup frames. The Prism and The Wall stickers are original
                  vector illustrations drawn for StickyNepal.
                </li>
              </ul>
              <p className="mt-4 text-[13px] leading-relaxed text-ash">
                Band posters and band stickers are unofficial fan-made tribute pieces and are not affiliated with or
                endorsed by the bands. The store owner is responsible for confirming rights and permissions for any
                supplied artwork before selling prints or stickers. Rights holders can contact{" "}
                <span className="font-mono text-bone/80">hello@stickynepal.com</span> for takedowns or corrections.
              </p>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="space-y-4 lg:sticky lg:top-[100px]">
              <div className="border border-violet/50 bg-violet/15 p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-acid">Our stance</p>
                <p className="mt-3 font-serif text-[23px] italic leading-snug text-bone/90">
                  Credit costs nothing. Taking someone&apos;s work without it costs everything.
                </p>
                <p className="mt-3 text-[13px] leading-relaxed text-ash">
                  If you believe something on this site uses your work incorrectly, email hello@stickynepal.com and
                  we&apos;ll fix it promptly.
                </p>
              </div>
              <Link href="/shop" className="btn-acid w-full">
                See the original art <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/about" className="btn-outline w-full">
                Read our story
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
