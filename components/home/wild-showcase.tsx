import { clsx } from "clsx";
import { ArrowUpRight } from "lucide-react";
import { Reveal, LinesReveal } from "../reveal";
import { ArtImage } from "../art-image";

function LaptopScene() {
  const stickers: { src: string; left: string; top: string; width: string; rot: string; round?: boolean; z?: number }[] = [
    { src: "/art/products/third-eye-1.svg", left: "3%", top: "4%", width: "28%", rot: "-8deg" },
    { src: "/art/products/total-chaos-1.svg", left: "31%", top: "1%", width: "27%", rot: "5deg" },
    { src: "/art/products/stay-weird-1.svg", left: "60%", top: "5%", width: "25%", rot: "9deg" },
    { src: "/art/products/no-signal-1.svg", left: "72%", top: "38%", width: "25%", rot: "-7deg" },
    { src: "/art/products/lost-in-space-1.svg", left: "3%", top: "38%", width: "27%", rot: "4deg" },
    { src: "/art/products/chaos-club-1.svg", left: "35%", top: "35%", width: "24%", rot: "-4deg", round: true, z: 2 },
    { src: "/art/products/alien-society-1.svg", left: "57%", top: "24%", width: "22%", rot: "11deg", round: true, z: 3 },
    { src: "/art/products/mind-control-1.svg", left: "15%", top: "65%", width: "25%", rot: "-6deg", round: true },
    { src: "/art/products/anti-social-1.svg", left: "45%", top: "62%", width: "24%", rot: "7deg", round: true, z: 2 },
    { src: "/art/products/space-cadet-1.svg", left: "56%", top: "68%", width: "21%", rot: "-10deg", round: true, z: 3 }
  ];
  return (
    <div className="absolute inset-0 overflow-hidden bg-[radial-gradient(circle_at_58%_34%,#4A2F6B_0%,#1C1328_46%,#0B0A0E_100%)]">
      <div className="bg-halftone absolute inset-0 text-bone/[0.07]" />
      <div className="absolute left-[8%] top-[8%] font-mono text-[9px] uppercase tracking-[0.26em] text-bone/45">
        Desk / 02:14 AM
      </div>
      {/* laptop */}
      <div className="absolute left-1/2 top-[52%] w-[84%] -translate-x-1/2 -translate-y-1/2 rotate-[-3deg] transition-transform duration-700 ease-out group-hover:rotate-[-1deg] group-hover:scale-[1.02]">
        <div className="relative rounded-[14px] bg-gradient-to-br from-[#D9D5CE] via-[#9A9690] to-[#595653] p-[2.6%] shadow-[0_45px_80px_rgba(0,0,0,0.7)]">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[5px] border border-black/50 bg-[#121016]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#2A1C3B_0%,#100D15_75%)]" />
            {stickers.map((s) => (
              <div
                key={s.src}
                className={clsx(
                  "absolute aspect-square overflow-hidden border border-bone/70 bg-ink shadow-[0_10px_18px_rgba(0,0,0,0.6)]",
                  s.round && "rounded-full"
                )}
                style={{ left: s.left, top: s.top, width: s.width, transform: `rotate(${s.rot})`, zIndex: s.z ?? 1 }}
              >
                <ArtImage src={s.src} alt="" fill sizes="130px" className="object-cover" />
              </div>
            ))}
            {/* glass reflection */}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.03)_26%,transparent_42%)]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/45 to-transparent" />
            <span className="absolute left-1/2 top-[1.6%] h-[4px] w-[5px] -translate-x-1/2 rounded-full bg-black/70" />
          </div>
        </div>
        <div className="mx-auto h-[10px] w-[106%] -translate-x-[2.8%] rounded-b-[10px] bg-gradient-to-b from-[#6C6864] via-[#3C3937] to-[#1D1B1A] shadow-[0_18px_24px_rgba(0,0,0,0.6)]" />
        <div className="mx-auto h-[5px] w-[18%] rounded-b-[6px] bg-black/50" />
      </div>
      <div className="absolute right-5 top-5 flex items-center gap-2 border border-bone/20 bg-ink/60 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.2em] text-bone/80 backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-acid" /> 10 stickers deep
      </div>
    </div>
  );
}

function WallScene() {
  const posters = [
    { src: "/art/products/the-third-eye-1.svg", left: "6%", top: "7%", width: "43%", rot: "-3.5deg", z: 1 },
    { src: "/art/products/total-chaos-poster-1.svg", left: "49%", top: "11%", width: "43%", rot: "3.2deg", z: 2 },
    { src: "/art/products/after-dark-1.svg", left: "27%", top: "35%", width: "44%", rot: "-1.8deg", z: 3 },
    { src: "/art/products/lost-civilization-1.svg", left: "66%", top: "47%", width: "31%", rot: "5deg", z: 4 }
  ];
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#15121A]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_8%,rgba(201,139,75,0.32)_0%,transparent_46%),radial-gradient(circle_at_70%_60%,rgba(128,82,165,0.28)_0%,transparent_58%),linear-gradient(180deg,#1D1923_0%,#0F0D14_100%)]" />
      <div className="bg-grid-fine absolute inset-0 opacity-40" />
      <div className="absolute inset-x-0 bottom-0 h-[8%] bg-gradient-to-t from-black/80 to-transparent" />
      {posters.map((p) => (
        <div
          key={p.src}
          className="absolute aspect-[5/7] shadow-[0_22px_40px_rgba(0,0,0,0.65)] transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          style={{ left: p.left, top: p.top, width: p.width, transform: `rotate(${p.rot})`, zIndex: p.z }}
        >
          <ArtImage src={p.src} alt="" fill sizes="240px" className="object-cover" />
          <span className="tape absolute -top-2 left-1/2 h-4 w-10 -translate-x-1/2 -rotate-2" aria-hidden="true" />
        </div>
      ))}
      <div className="absolute bottom-[4%] left-[5%] z-10 font-mono text-[8px] uppercase tracking-[0.22em] text-bone/50">
        No frames. No fear.
      </div>
    </div>
  );
}

function StreetScene() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#120D19]">
      <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]">
        <ArtImage
          src="/art/products/experimental-art-hoodie-1.svg"
          alt="Experimental Art Hoodie lookbook"
          fill
          sizes="(max-width: 768px) 100vw, 40vw"
          className="object-cover object-center"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.45)_0%,transparent_28%,transparent_55%,rgba(8,8,8,0.94)_100%)]" />
      <div className="absolute right-4 top-4 rotate-90 font-mono text-[8px] uppercase tracking-[0.3em] text-acid">
        Look 03 — Night Shift
      </div>
      <div className="absolute left-4 top-4 -rotate-3 border border-bone/30 bg-ink/60 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.2em] text-bone backdrop-blur">
        420 GSM / Screen printed
      </div>
      <p className="absolute left-4 top-[22%] font-display text-[clamp(2.8rem,5vw,4.2rem)] uppercase leading-[0.82] text-acid [text-shadow:3px_3px_0_#080808]">
        Worn
        <br />
        loud.
      </p>
    </div>
  );
}

function BackpackScene() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#3A2A54_0%,#18121F_55%,#0A090D_100%)]">
      <div className="bg-halftone absolute inset-0 text-bone/[0.06]" />
      <div className="absolute left-1/2 top-[48%] h-[88%] w-[78%] -translate-x-1/2 -translate-y-1/2 rotate-[-2deg] transition-transform duration-700 ease-out group-hover:rotate-[0deg] group-hover:scale-[1.03]">
        <svg viewBox="0 0 300 380" className="h-full w-full overflow-visible drop-shadow-[0_26px_36px_rgba(0,0,0,0.65)]" aria-hidden="true">
          <defs>
            <linearGradient id="bp-body" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#34303A" />
              <stop offset="0.5" stopColor="#1D1A22" />
              <stop offset="1" stopColor="#0E0C11" />
            </linearGradient>
            <linearGradient id="bp-flap" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3B3642" />
              <stop offset="1" stopColor="#211D27" />
            </linearGradient>
          </defs>
          {/* straps behind */}
          <path d="M 96 70 C 74 8 122 2 140 38" fill="none" stroke="#17151B" strokeWidth="20" strokeLinecap="round" />
          <path d="M 204 70 C 226 8 178 2 160 38" fill="none" stroke="#17151B" strokeWidth="20" strokeLinecap="round" />
          {/* body */}
          <path d="M 62 84 Q 62 34 150 34 Q 238 34 238 84 L 256 318 Q 258 362 214 364 L 86 364 Q 42 362 44 318 Z" fill="url(#bp-body)" stroke="#0A090C" strokeWidth="4" />
          <path d="M 56 270 Q 50 330 88 350" fill="none" stroke="#5B5563" strokeWidth="2" strokeDasharray="5 5" opacity="0.65" />
          <path d="M 244 270 Q 250 330 212 350" fill="none" stroke="#5B5563" strokeWidth="2" strokeDasharray="5 5" opacity="0.65" />
          {/* side pockets */}
          <path d="M 44 240 Q 24 250 24 300 Q 24 330 48 332 Z" fill="#16141A" stroke="#08070A" strokeWidth="3" />
          <path d="M 256 240 Q 276 250 276 300 Q 276 330 252 332 Z" fill="#16141A" stroke="#08070A" strokeWidth="3" />
          {/* flap */}
          <path d="M 62 84 Q 62 34 150 34 Q 238 34 238 84 L 246 152 Q 150 188 54 152 Z" fill="url(#bp-flap)" stroke="#08070A" strokeWidth="4" />
          <path d="M 70 110 Q 150 140 230 110" fill="none" stroke="#625B6C" strokeWidth="2" strokeDasharray="6 5" opacity="0.7" />
          {/* buckle straps */}
          <rect x="102" y="142" width="22" height="86" rx="4" fill="#121016" stroke="#060507" strokeWidth="3" />
          <rect x="176" y="142" width="22" height="86" rx="4" fill="#121016" stroke="#060507" strokeWidth="3" />
          <rect x="98" y="178" width="30" height="16" rx="3" fill="#B7FF45" stroke="#080808" strokeWidth="2.5" />
          <rect x="172" y="178" width="30" height="16" rx="3" fill="#B7FF45" stroke="#080808" strokeWidth="2.5" />
          {/* front pocket */}
          <rect x="82" y="238" width="136" height="102" rx="14" fill="#19161E" stroke="#08070A" strokeWidth="4" />
          <path d="M 92 262 H 208" stroke="#514B5A" strokeWidth="2.5" strokeDasharray="5 4" />
          <path d="M 198 258 L 206 264 L 200 272" fill="none" stroke="#B7FF45" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* small woven label */}
          <rect x="108" y="300" width="84" height="22" fill="#E8E1D4" />
          <text x="150" y="315" textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight="700" fontSize="10" letterSpacing="1.5" fill="#080808">
            STICKYNEPAL
          </text>
          <path d="M 150 36 V 54" stroke="#08070A" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>
      {/* pinned badges */}
      <div className="absolute left-[29%] top-[17%] z-10 aspect-square w-[20%] -rotate-[8deg] overflow-hidden rounded-full border-2 border-bone/70 shadow-[0_10px_18px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:-rotate-[3deg]">
        <ArtImage src="/art/products/chaos-club-1.svg" alt="" fill sizes="100px" className="object-cover" />
      </div>
      <div className="absolute left-[53%] top-[19%] z-10 aspect-square w-[19%] rotate-[9deg] overflow-hidden rounded-full border-2 border-bone/70 shadow-[0_10px_18px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:rotate-[4deg]">
        <ArtImage src="/art/products/alien-society-1.svg" alt="" fill sizes="100px" className="object-cover" />
      </div>
      <div className="absolute left-[22%] top-[48%] z-10 aspect-square w-[19%] -rotate-[5deg] overflow-hidden rounded-full border-2 border-bone/70 shadow-[0_10px_18px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:rotate-[2deg]">
        <ArtImage src="/art/products/anti-social-1.svg" alt="" fill sizes="100px" className="object-cover" />
      </div>
      <div className="absolute left-[58%] top-[47%] z-10 aspect-square w-[18%] rotate-[6deg] overflow-hidden rounded-full border-2 border-bone/70 shadow-[0_10px_18px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:-rotate-[2deg]">
        <ArtImage src="/art/products/space-cadet-1.svg" alt="" fill sizes="100px" className="object-cover" />
      </div>
    </div>
  );
}

function WallMuralScene() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0C0A12]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_45%_40%,rgba(128,82,165,0.38)_0%,rgba(30,18,46,0.5)_46%,#0A0810_80%)]" />
      <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]">
        <ArtImage
          src="/art/wallpapers/third-eye-temple-scene.png"
          alt="Third Eye Temple peel-and-stick wall mural pasted across a café wall"
          fill
          sizes="(max-width: 768px) 100vw, 32vw"
          className="object-cover"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.3)_0%,transparent_26%,transparent_50%,rgba(8,8,8,0.94)_100%)]" />
      <div className="absolute right-4 top-4 rotate-90 font-mono text-[8px] uppercase tracking-[0.3em] text-acid">
        Café wall — Third Eye Temple
      </div>
      <div className="absolute left-4 top-4 -rotate-2 border border-bone/30 bg-ink/60 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.2em] text-bone backdrop-blur">
        Peel &amp; stick / 2 × 4 ft panels
      </div>
    </div>
  );
}

const SHOTS = [
  {
    id: "laptop",
    tag: "01 / On your screen",
    title: "Sticker-bombed.",
    sub: "Laptop lid, Kathmandu. Ten stickers deep and still room for one more.",
    span: "md:col-span-7",
    aspect: "aspect-[4/3] sm:aspect-[16/10]",
    scene: <LaptopScene />
  },
  {
    id: "wall",
    tag: "02 / On your wall",
    title: "Wall of noise.",
    sub: "Archival posters, taped raw. Zero frames, zero fear.",
    span: "md:col-span-5",
    aspect: "aspect-[4/5] sm:aspect-[4/3] md:aspect-[4/5]",
    scene: <WallScene />
  },
  {
    id: "street",
    tag: "03 / On your back",
    title: "Worn loud.",
    sub: "Experimental Art Hoodie. 420 GSM of bad ideas in the best way.",
    span: "md:col-span-5",
    aspect: "aspect-[4/5] sm:aspect-[4/3] md:aspect-[4/5]",
    scene: <StreetScene />
  },
  {
    id: "backpack",
    tag: "04 / On your bag",
    title: "Pinned & dangerous.",
    sub: "Hard-enamel badges on a beat-up canvas pack. Allegiances on display.",
    span: "md:col-span-3",
    aspect: "aspect-[4/5]",
    scene: <BackpackScene />
  },
  {
    id: "mural",
    tag: "05 / Floor to ceiling",
    title: "Full-wall art.",
    sub: "Third Eye Temple peel-and-stick mural — café-sized panels that turn a blank wall into a portal.",
    span: "md:col-span-4",
    aspect: "aspect-[4/5] sm:aspect-[4/3] md:aspect-[4/5]",
    scene: <WallMuralScene />
  }
];

export function WildShowcase() {
  return (
    <section id="wild" aria-labelledby="wild-heading" className="relative border-b border-line bg-ink py-20 sm:py-28">
      <div className="container-x">
        <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-5 flex items-center gap-2">
              <span className="h-1.5 w-6 bg-acid" /> (06) — Lookbook / Out in the world
            </p>
            <LinesReveal
              as="h2"
              id="wild-heading"
              lines={[
                <span key="l1" className="block">Sticky in</span>,
                <span key="l2" className="block">the wild<span className="text-acid">.</span></span>
              ]}
              className="font-display text-[clamp(3.4rem,8.4vw,8rem)] uppercase leading-[0.84] tracking-[0.01em] text-bone"
            />
          </div>
          <Reveal delay={0.15} className="max-w-sm md:pb-2">
            <p className="text-[15px] leading-relaxed text-ash">
              Art doesn&apos;t belong in a vault. It belongs on your lid, your wall, your bag, the café down the street.
              Here&apos;s how the StickyNepal fam makes their world look less beige.
            </p>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-bone/70">
              #StickyInTheWild <span className="text-acid">✦</span> #StickItWearItLiveIt
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:gap-5 md:mt-16 md:grid-cols-12">
          {SHOTS.map((shot, i) => (
            <Reveal key={shot.id} className={shot.span} delay={0.04 * (i % 3)} y={32}>
              <article
                className={clsx(
                  "group relative w-full overflow-hidden border border-line bg-coal",
                  shot.aspect
                )}
              >
                <div className="absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]">
                  {shot.scene}
                </div>
                <span className="absolute left-4 top-4 z-30 border border-bone/25 bg-ink/65 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.2em] text-bone backdrop-blur">
                  {shot.tag}
                </span>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1/2 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-4 p-5 sm:p-6">
                  <div>
                    <h3 className="font-display text-[clamp(1.9rem,3.3vw,3rem)] uppercase leading-[0.9] text-bone">
                      {shot.title}
                    </h3>
                    <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-bone/65">{shot.sub}</p>
                  </div>
                  <span className="hidden h-9 w-9 shrink-0 items-center justify-center border border-bone/35 text-bone transition-all duration-500 group-hover:border-acid group-hover:bg-acid group-hover:text-ink sm:flex">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
