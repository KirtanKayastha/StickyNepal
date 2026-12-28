import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal, LinesReveal } from "../reveal";

const PRINCIPLES = [
  { n: "01", title: "Made independently in Kathmandu", copy: "Drawn, printed and packed by people who actually live here. Not a dropshipped alias." },
  { n: "02", title: "Small runs, real materials", copy: "Heavyweight cotton, hard enamel, archival paper and waterproof, heat-resistant vinyl. Rain, sun and weather swings won't peel, crack or fade it. Stuff that lasts." },
  { n: "03", title: "Art for the creatively restless", copy: "No focus groups, no trend-chasing. Just work that makes a room feel like yours." }
];

function ManifestoGlyph() {
  return (
    <svg viewBox="0 0 700 700" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <path id="mfg-circle" d="M 350 350 m -296 0 a 296 296 0 1 1 592 0 a 296 296 0 1 1 -592 0" />
        <radialGradient id="mfg-iris" cx="42%" cy="40%" r="62%">
          <stop offset="0" stopColor="#E2CDFB" />
          <stop offset="0.4" stopColor="#9A72C7" />
          <stop offset="0.8" stopColor="#5B3582" />
          <stop offset="1" stopColor="#2A163D" />
        </radialGradient>
        <clipPath id="mfg-eyeclip">
          <path d="M 170 360 Q 350 206 530 360 Q 350 516 170 360 Z" />
        </clipPath>
      </defs>

      <circle cx="350" cy="350" r="322" fill="none" stroke="#8052A5" strokeWidth="1.4" opacity="0.5" />
      <circle cx="350" cy="350" r="270" fill="none" stroke="#B695DD" strokeWidth="1.2" strokeDasharray="2 10" opacity="0.6" />

      {/* rotating text ring */}
      <g className="animate-spin-slow" style={{ transformOrigin: "350px 350px", animationDuration: "55s" }}>
        <text fontFamily="var(--font-mono)" fontSize="17" letterSpacing="7" fill="#B695DD" fontWeight="700">
          <textPath href="#mfg-circle" startOffset="0%">
            NOT JUST DECORATION ✦ IT&apos;S AN IDENTITY ✦ STICK IT ✦ WEAR IT ✦ LIVE IT ✦
          </textPath>
        </text>
      </g>

      {/* orbit lines */}
      <ellipse cx="350" cy="350" rx="318" ry="110" fill="none" stroke="#B695DD" strokeWidth="2.2" opacity="0.65" transform="rotate(-24 350 350)" />
      <ellipse cx="350" cy="350" rx="318" ry="110" fill="none" stroke="#8052A5" strokeWidth="1.6" opacity="0.55" transform="rotate(22 350 350)" />

      {/* petals */}
      <g transform="translate(350 350)" fill="none" stroke="#8052A5" strokeWidth="1.8" opacity="0.75">
        {Array.from({ length: 14 }, (_, i) => i * (360 / 14)).map((a) => (
          <ellipse key={a} cx="0" cy="-152" rx="36" ry="92" transform={`rotate(${a})`} />
        ))}
        {Array.from({ length: 14 }, (_, i) => i * (360 / 14)).map((a) => (
          <ellipse key={`b-${a}`} cx="0" cy="-112" rx="24" ry="64" transform={`rotate(${a + 12.8})`} stroke="#49305F" strokeWidth="3.6" />
        ))}
      </g>

      {/* eye */}
      <path d="M 170 360 Q 350 206 530 360 Q 350 516 170 360 Z" fill="#DED5C3" />
      <g clipPath="url(#mfg-eyeclip)">
        <path d="M 170 360 Q 350 194 530 360 L 530 280 L 170 280 Z" fill="#7E7364" opacity="0.52" />
        <circle cx="350" cy="368" r="90" fill="url(#mfg-iris)" stroke="#0B0712" strokeWidth="5" />
        {Array.from({ length: 36 }, (_, i) => {
          const a = (Math.PI * 2 * i) / 36;
          return (
            <line
              key={i}
              x1={350 + Math.cos(a) * 54}
              y1={368 + Math.sin(a) * 54}
              x2={350 + Math.cos(a) * 84}
              y2={368 + Math.sin(a) * 84}
              stroke="#1B0E29"
              strokeWidth="2.2"
              opacity="0.65"
            />
          );
        })}
        <circle cx="350" cy="368" r="60" fill="none" stroke="#B7FF45" strokeWidth="3.5" opacity="0.85" />
        <circle cx="350" cy="368" r="38" fill="#08070B" />
        <circle cx="366" cy="350" r="12" fill="#F3EDE2" />
      </g>
      <path d="M 170 360 Q 350 206 530 360" fill="none" stroke="#08070B" strokeWidth="9" strokeLinecap="round" />
      <path d="M 170 360 Q 350 516 530 360" fill="none" stroke="#08070B" strokeWidth="5" strokeLinecap="round" />
      <path d="M 350 150 L 552 520 L 148 520 Z" fill="none" stroke="#B695DD" strokeWidth="7" strokeLinejoin="round" />
      <polygon points="350,124 360,140 350,156 340,140" fill="#B7FF45" />
      <polygon points="596,470 604,480 612,470 604,460" fill="#B7FF45" />
    </svg>
  );
}

export function Manifesto() {
  return (
    <section
      id="manifesto"
      aria-labelledby="manifesto-heading"
      className="relative scroll-mt-24 overflow-hidden border-b border-line bg-[#0B0910] py-20 sm:py-28 lg:py-36"
    >
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute -left-40 bottom-[-20%] h-[560px] w-[560px] rounded-full bg-violet-deep/35 blur-[130px]" />
      <div className="pointer-events-none absolute right-[-4%] top-1/2 hidden h-[640px] w-[640px] -translate-y-1/2 opacity-95 lg:block xl:right-[1%] xl:h-[690px] xl:w-[690px]">
        <ManifestoGlyph />
      </div>
      <div className="pointer-events-none absolute right-[-46%] top-[6%] h-[460px] w-[460px] opacity-25 sm:right-[-22%] sm:h-[540px] sm:w-[540px] lg:hidden">
        <ManifestoGlyph />
      </div>

      <p className="pointer-events-none absolute right-5 top-28 hidden rotate-180 font-mono text-[9px] uppercase tracking-[0.34em] text-ash/60 [writing-mode:vertical-rl] xl:block">
        Manifesto / File 003 — Stickynepal
      </p>

      <div className="container-x relative z-10">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            <p className="eyebrow mb-6 flex items-center gap-2">
              <span className="h-1.5 w-6 bg-violet" /> (03) — The StickyNepal manifesto
            </p>

            <LinesReveal
              as="h2"
              id="manifesto-heading"
              lines={[
                <span key="l1" className="block">Not just</span>,
                <span key="l2" className="block"><span className="text-outline">decoration.</span></span>,
                <span key="l3" className="block">It&apos;s an</span>,
                <span key="l4" className="block"><span className="text-acid">identity.</span></span>
              ]}
              className="font-display text-[clamp(3.2rem,9vw,8.2rem)] uppercase leading-[0.83] tracking-[0.01em] text-bone"
            />

            <Reveal delay={0.12} className="mt-9 max-w-2xl">
              <p className="text-[17px] leading-relaxed text-bone/85 sm:text-[19px] sm:leading-[1.75]">
                StickyNepal is a space for art, expression, and individuality. From the things you stick on your laptop
                to the posters that define your walls, we believe your surroundings should say something about you.
              </p>
              <p className="mt-5 font-serif text-[24px] italic leading-snug text-ash sm:text-[28px]">
                Your world. Your wall. Your rules. We just make the stuff that says it out loud.
              </p>
            </Reveal>

            <Reveal delay={0.2} className="mt-10 flex flex-wrap items-center gap-5">
              <Link href="/about" className="btn-acid group">
                Read the full story <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/shop"
                className="group inline-flex items-center gap-2 font-condensed text-[15px] font-bold uppercase tracking-[0.18em] text-bone/80 transition-colors hover:text-acid"
              >
                Or just browse the goods
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          </div>
        </div>

        {/* Principles */}
        <div className="mt-16 grid grid-cols-1 border-t border-line sm:grid-cols-3 sm:gap-0 lg:mt-24 lg:ml-0">
          {PRINCIPLES.map((p, i) => (
            <Reveal
              key={p.n}
              delay={0.08 * i}
              className={`border-b border-line py-6 sm:border-b-0 sm:py-0 ${
                i > 0 ? "sm:border-l sm:border-line sm:pl-6 lg:pl-8" : ""
              } ${i < 2 ? "sm:pr-6 lg:pr-8" : ""}`}
            >
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-acid">{p.n} /</span>
              <h3 className="mt-2 font-condensed text-[22px] font-bold uppercase leading-tight tracking-[0.05em] text-bone">
                {p.title}
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-ash">{p.copy}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
