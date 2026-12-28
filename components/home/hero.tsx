"use client";

import { useId, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue
} from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Star } from "lucide-react";
import { Magnetic } from "../magnetic";

const ease = [0.22, 1, 0.36, 1] as const;

function HeroEye() {
  const id = useId().replace(/:/g, "");
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  const rays = Array.from({ length: 48 }, (_, i) => i * 7.5);
  const lashes = [-0.72, -0.56, -0.4, -0.24, -0.08, 0.08, 0.24, 0.4, 0.56, 0.72];
  return (
    <svg viewBox="0 0 600 600" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-iris`} cx="42%" cy="40%" r="62%">
          <stop offset="0" stopColor="#D9C2F5" />
          <stop offset="0.38" stopColor="#9A72C7" />
          <stop offset="0.78" stopColor="#5B3582" />
          <stop offset="1" stopColor="#2A163D" />
        </radialGradient>
        <radialGradient id={`${id}-sclera`} cx="50%" cy="42%" r="65%">
          <stop offset="0" stopColor="#F3EDE2" />
          <stop offset="0.72" stopColor="#D8CFBF" />
          <stop offset="1" stopColor="#9B9182" />
        </radialGradient>
        <clipPath id={`${id}-eyeclip`}>
          <path d="M 126 318 Q 300 162 474 318 Q 300 482 126 318 Z" />
        </clipPath>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#8052A5" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#8052A5" stopOpacity="0.15" />
          <stop offset="1" stopColor="#8052A5" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="300" cy="300" r="296" fill={`url(#${id}-glow)`} />

      {/* rotating outer system */}
      <g className="origin-center animate-spin-slow" style={{ transformOrigin: "300px 300px" }}>
        <circle cx="300" cy="300" r="282" fill="none" stroke="#B695DD" strokeWidth="1.4" strokeDasharray="2 10" opacity="0.75" />
        <circle cx="300" cy="300" r="266" fill="none" stroke="#8052A5" strokeWidth="1.2" opacity="0.55" />
        {rays.map((a, i) => (
          <line
            key={a}
            x1="300"
            y1="26"
            x2="300"
            y2={i % 4 === 0 ? "48" : "38"}
            stroke={i % 4 === 0 ? "#B7FF45" : "#B695DD"}
            strokeWidth={i % 4 === 0 ? "2.2" : "1.2"}
            opacity={i % 4 === 0 ? 0.9 : 0.5}
            transform={`rotate(${a} 300 300)`}
          />
        ))}
        <ellipse cx="300" cy="300" rx="292" ry="104" fill="none" stroke="#B695DD" strokeWidth="2" opacity="0.7" transform="rotate(-26 300 300)" />
        <ellipse cx="300" cy="300" rx="292" ry="104" fill="none" stroke="#8052A5" strokeWidth="1.4" opacity="0.55" transform="rotate(22 300 300)" />
        <ellipse cx="300" cy="300" rx="220" ry="290" fill="none" stroke="#E8E1D4" strokeWidth="0.9" opacity="0.22" transform="rotate(18 300 300)" />
        <polygon points="300,14 306,26 300,38 294,26" fill="#B7FF45" />
        <polygon points="556,388 566,394 576,388 566,382" fill="#E8E1D4" />
      </g>

      {/* petals */}
      <g transform="translate(300 300)" fill="none" stroke="#8052A5" strokeWidth="1.6" opacity="0.8">
        {petals.map((a) => (
          <ellipse key={a} cx="0" cy="-142" rx="34" ry="86" transform={`rotate(${a})`} />
        ))}
        {petals.map((a) => (
          <ellipse key={`inner-${a}`} cx="0" cy="-100" rx="22" ry="62" transform={`rotate(${a + 15})`} stroke="#49305F" strokeWidth="3.2" />
        ))}
      </g>

      {/* eye */}
      <g>
        <path d="M 126 318 Q 300 162 474 318 Q 300 482 126 318 Z" fill={`url(#${id}-sclera)`} />
        <g clipPath={`url(#${id}-eyeclip)`}>
          <path d="M 126 318 Q 300 150 474 318 L 474 240 L 126 240 Z" fill="#7E7364" opacity="0.5" />
          <circle cx="300" cy="326" r="88" fill={`url(#${id}-iris)`} stroke="#0B0712" strokeWidth="5" />
          {Array.from({ length: 36 }, (_, i) => {
            const a = (Math.PI * 2 * i) / 36;
            return (
              <line
                key={i}
                x1={300 + Math.cos(a) * 52}
                y1={326 + Math.sin(a) * 52}
                x2={300 + Math.cos(a) * 82}
                y2={326 + Math.sin(a) * 82}
                stroke="#1B0E29"
                strokeWidth="2.2"
                opacity="0.65"
              />
            );
          })}
          <circle cx="300" cy="326" r="58" fill="none" stroke="#B7FF45" strokeWidth="3.5" opacity="0.85" />
          <circle cx="300" cy="326" r="38" fill="#08070B" />
          <circle cx="316" cy="308" r="12" fill="#F3EDE2" opacity="0.95" />
          <circle cx="286" cy="342" r="4.5" fill="#B7FF45" opacity="0.8" />
        </g>
        <path d="M 126 318 Q 300 162 474 318" fill="none" stroke="#08070B" strokeWidth="9" strokeLinecap="round" />
        <path d="M 126 318 Q 300 482 474 318" fill="none" stroke="#08070B" strokeWidth="5" strokeLinecap="round" />
        {lashes.map((t) => {
          const x = 126 + (474 - 126) * (0.5 + t * 0.5);
          const y = 318 - 156 * (1 - t * t);
          return (
            <line
              key={t}
              x1={x}
              y1={y}
              x2={x + t * 30}
              y2={y - 32 - Math.abs(t) * 10}
              stroke="#08070B"
              strokeWidth="5"
              strokeLinecap="round"
            />
          );
        })}
      </g>

      {/* triangle */}
      <path d="M 300 112 L 492 476 L 108 476 Z" fill="none" stroke="#B695DD" strokeWidth="7" strokeLinejoin="round" />
      <path d="M 300 112 L 326 476" fill="none" stroke="#B7FF45" strokeWidth="3" opacity="0.9" />
      <polygon points="300,90 308,104 300,118 292,104" fill="#B7FF45" />
    </svg>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const ySlow = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const yMid = useTransform(scrollYProgress, [0, 1], [0, -130]);
  const yFast = useTransform(scrollYProgress, [0, 1], [0, -210]);
  const yCopy = useTransform(scrollYProgress, [0, 1], [0, 90]);

  const parallax = (v: MotionValue<number>) => (reduced ? undefined : { y: v });

  return (
    <section
      ref={ref}
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden bg-ink lg:min-h-[calc(100svh-104px)]"
    >
      {/* Atmosphere */}
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -left-40 top-20 h-[460px] w-[460px] rounded-full bg-violet-deep/25 blur-[120px]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      <p
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-3 left-1/2 hidden -translate-x-1/2 select-none whitespace-nowrap font-display text-[19vw] uppercase leading-none text-bone/[0.035] lg:block"
      >
        STICKYNEPAL
      </p>

      {/* vertical label */}
      <p className="pointer-events-none absolute bottom-28 left-3 z-20 hidden rotate-180 font-mono text-[9px] uppercase tracking-[0.34em] text-ash/80 [writing-mode:vertical-rl] xl:block">
        INDEPENDENT ART &amp; EXPERIMENTAL MERCH — NEPAL
      </p>

      <div className="container-x relative z-10 grid grid-cols-1 gap-10 pb-14 pt-8 sm:pt-12 lg:min-h-[calc(100svh-104px)] lg:grid-cols-12 lg:gap-0 lg:pb-14 lg:pt-12">
        {/* Copy */}
        <motion.div
          style={parallax(yCopy)}
          className="relative z-30 flex flex-col justify-center lg:col-span-7 lg:pb-4 lg:pr-4 xl:pl-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[9px] uppercase tracking-[0.22em] text-ash sm:text-[10px]"
          >
            <span className="inline-flex items-center gap-2 text-bone">
              <span className="h-1.5 w-1.5 bg-acid" /> Issue 001 — Kathmandu
            </span>
            <span className="text-violet">✦</span>
            <span>Independent since day one</span>
            <span className="hidden h-px w-14 bg-line sm:block" />
          </motion.div>

          <h1
            id="hero-heading"
            className="font-display text-[clamp(2.85rem,15.2vw,9rem)] uppercase leading-[0.84] tracking-[0.005em] text-bone lg:text-[clamp(4.4rem,8.6vw,9rem)] lg:leading-[0.83] lg:whitespace-nowrap"
          >
            <span className="block overflow-hidden pb-[0.03em]">
              <motion.span
                className="block"
                initial={{ y: "112%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.95, delay: 0.08, ease }}
              >
                Your World.
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.03em]">
              <motion.span
                className="text-outline block"
                initial={{ y: "112%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.95, delay: 0.19, ease }}
              >
                Your Wall.
              </motion.span>
            </span>
            <span className="relative block overflow-hidden pb-[0.03em]">
              <motion.span
                className="block"
                initial={{ y: "112%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.95, delay: 0.3, ease }}
              >
                Your Rules<span className="text-acid">.</span>
              </motion.span>
            </span>
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.58, ease }}
            className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 sm:mt-7"
          >
            <Star className="h-4 w-4 fill-acid text-acid" />
            <p className="font-serif text-[clamp(1.35rem,2.2vw,1.95rem)] italic leading-none text-bone/95">
              Art worth sticking around for.
            </p>
            <span className="hidden font-mono text-[9px] uppercase tracking-[0.22em] text-ash sm:inline">
              [ est. KTM ]
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease }}
            className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 sm:mt-9"
          >
            <Magnetic strength={0.2}>
              <Link href="/shop" className="btn-acid !px-7 !py-[19px] !text-[16px]">
                Explore the collection <ArrowRight className="h-4 w-4" />
              </Link>
            </Magnetic>
            <Link
              href="#manifesto"
              className="group inline-flex items-center gap-2.5 border-b border-bone/35 pb-1 font-condensed text-[15px] font-bold uppercase tracking-[0.18em] text-bone transition-colors hover:border-acid hover:text-acid"
            >
              Discover StickyNepal
              <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1" />
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.95 }}
            className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 font-mono text-[9px] uppercase tracking-[0.2em] text-ash sm:mt-12"
          >
            <span className="inline-flex items-center gap-2">
              <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-acid" />
              New drops every full moon-ish
            </span>
            <span className="hidden text-line sm:inline">/</span>
            <span className="hidden sm:inline">Band Stickers · Stickers · Badges · Merch · Posters · Wall Murals</span>
          </motion.div>
        </motion.div>

        {/* Collage */}
        <div className="relative z-10 h-[440px] sm:h-[560px] lg:col-span-5 lg:h-auto lg:min-h-[560px]">
          {/* Portal + eye */}
          <motion.div
            style={parallax(ySlow)}
            className="absolute right-[0%] top-[2%] z-10 h-[94%] w-[88%] sm:right-[2%] lg:right-[-4%] lg:top-[4%] lg:h-[90%] lg:w-[98%]"
          >
            <div className="absolute inset-0 rotate-[2.5deg] overflow-hidden border border-bone/15 bg-[#0E0A14] shadow-[0_40px_90px_rgba(0,0,0,0.55)]">
              <div className="absolute left-[6%] top-[5%] h-[90%] w-[88%] rounded-full bg-[radial-gradient(circle_at_34%_28%,#9d78cc_0%,#6a4194_30%,#3d2359_58%,#170d24_82%,#0b0710_100%)]" />
              <div className="bg-halftone absolute inset-0 text-bone/[0.16]" />
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/85 to-transparent" />
              <div className="absolute left-4 top-4 font-mono text-[8px] uppercase tracking-[0.26em] text-bone/60">
                Portal / 001
              </div>
              <div className="absolute bottom-4 right-4 font-mono text-[8px] uppercase tracking-[0.26em] text-bone/60">
                27.7172° N
              </div>
            </div>
          </motion.div>

          <motion.div
            style={parallax(yMid)}
            className="absolute right-[4%] top-[6%] z-20 h-[88%] w-[82%] sm:right-[6%] lg:right-[2%] lg:top-[5%] lg:h-[90%] lg:w-[90%]"
          >
            <div className="animate-spin-slow h-full w-full" style={{ animationDuration: "80s" }}>
              <HeroEye />
            </div>
          </motion.div>

          {/* Bust xerox card */}
          <motion.div
            style={parallax(yFast)}
            className="absolute left-[2%] top-[9%] z-30 w-[52%] rotate-[-4deg] sm:left-[4%] sm:w-[48%] lg:left-[-6%] lg:top-[8%] lg:w-[50%]"
          >
            <div className="absolute -inset-1.5 translate-x-2 translate-y-2 bg-violet" aria-hidden="true" />
            <div className="relative border-[5px] border-bone bg-bone p-1 shadow-[0_28px_60px_rgba(0,0,0,0.65)]">
              <div className="relative aspect-[3/4] overflow-hidden bg-[#0B0B0B]">
                <Image
                  src="/art/brand/david.jpg"
                  alt="High-contrast xerox detail of Michelangelo's David"
                  fill
                  priority
                  sizes="(max-width: 1024px) 45vw, 320px"
                  className="object-cover object-[50%_26%] grayscale contrast-[1.12]"
                />
                <div className="bg-halftone pointer-events-none absolute inset-0 text-violet/35 mix-blend-screen opacity-60" />
                <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.22)_0px,rgba(0,0,0,0.22)_1px,transparent_1px,transparent_4px)] opacity-40" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
                <span className="absolute left-2.5 top-2.5 border border-bone/50 px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.2em] text-bone">
                  Fig. 01
                </span>
                <p className="absolute bottom-2.5 left-2.5 right-2.5 font-mono text-[7.5px] uppercase leading-relaxed tracking-[0.16em] text-bone/80">
                  Classical calm / modern noise
                  <br />
                  Xerox no. 27 — KTM
                </p>
              </div>
            </div>
            <div className="tape absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-3" aria-hidden="true" />
          </motion.div>

          {/* Acid seal sticker */}
          <motion.div
            style={parallax(yFast)}
            className="absolute right-[0%] top-[0%] z-40 sm:right-[2%] lg:right-[-2%] lg:top-[2%]"
          >
            <div className="animate-float relative flex h-[92px] w-[92px] rotate-[10deg] items-center justify-center rounded-full bg-acid text-ink shadow-[0_18px_40px_rgba(0,0,0,0.55)] sm:h-[112px] sm:w-[112px]">
              <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" aria-hidden="true">
                <circle cx="60" cy="60" r="55" fill="none" stroke="#080808" strokeWidth="1.5" strokeDasharray="2 5" />
                <circle cx="60" cy="60" r="42" fill="none" stroke="#080808" strokeWidth="1" opacity="0.55" />
              </svg>
              <div className="relative text-center">
                <p className="font-display text-[17px] uppercase leading-[0.88] tracking-wide sm:text-[21px]">
                  Stick
                  <br />
                  It.
                </p>
                <p className="mt-1 font-mono text-[6.5px] font-bold uppercase tracking-[0.18em]">Est. KTM</p>
              </div>
            </div>
          </motion.div>

          {/* TOTAL CHAOS mini poster sticker */}
          <motion.div
            style={parallax(yMid)}
            className="absolute bottom-[3%] left-[-1%] z-40 w-[44%] max-w-[210px] rotate-[-7deg] sm:left-[2%] sm:w-[38%] lg:left-[-8%] lg:bottom-[2%] lg:w-[42%]"
          >
            <div className="animate-float border-[5px] border-bone bg-paper p-2.5 text-ink shadow-[0_24px_50px_rgba(0,0,0,0.65)] [animation-delay:-2.4s]">
              <div className="flex items-center justify-between border-b border-ink pb-1 font-mono text-[6px] font-bold uppercase tracking-[0.16em]">
                <span>SN-STK-002</span>
                <span>Hand-cut vinyl</span>
              </div>
              <p className="mt-1.5 font-display text-[clamp(1.5rem,4.2vw,2.35rem)] uppercase leading-[0.82] tracking-wide">
                Total
                <br />
                Chaos
              </p>
              <div className="mt-2 flex items-end justify-between gap-2">
                <div className="bg-halftone h-8 flex-1 text-ink" />
                <span className="bg-acid px-1.5 py-1 font-mono text-[6px] font-bold uppercase tracking-[0.12em]">
                  No refunds
                </span>
              </div>
            </div>
            <span className="absolute -top-2.5 left-8 h-5 w-14 rotate-6 bg-violet/80" aria-hidden="true" />
          </motion.div>

          {/* barcode ticket */}
          <motion.div
            style={parallax(ySlow)}
            className="absolute bottom-[4%] right-[2%] z-30 hidden w-[34%] max-w-[178px] rotate-[5deg] border border-bone/25 bg-ink/90 p-3 shadow-[0_18px_40px_rgba(0,0,0,0.5)] backdrop-blur sm:block lg:right-[-4%]"
          >
            <div className="flex h-9 items-end gap-[2px] overflow-hidden" aria-hidden="true">
              {Array.from({ length: 34 }, (_, i) => (
                <span
                  key={i}
                  className="block h-full bg-bone"
                  style={{ width: `${(i * 7) % 4 === 0 ? 3 : (i * 5) % 3 === 0 ? 1 : 2}px`, opacity: i % 5 === 0 ? 0.5 : 1 }}
                />
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[7px] uppercase tracking-[0.18em] text-bone/70">
              <span>SN / KTM / 001</span>
              <span className="text-acid">✶</span>
            </div>
            <p className="mt-1 font-condensed text-[15px] font-bold uppercase leading-none tracking-[0.08em] text-bone">
              Made to stick
            </p>
          </motion.div>

          {/* tiny doodles */}
          <svg
            aria-hidden="true"
            viewBox="0 0 80 80"
            className="absolute right-[22%] top-[48%] z-40 h-10 w-10 rotate-12 text-acid sm:h-12 sm:w-12"
          >
            <path d="M40 4 L47 30 L74 24 L54 43 L71 62 L46 54 L36 78 L31 53 L6 59 L25 40 L9 19 L33 29 Z" fill="currentColor" />
          </svg>
          <span className="absolute left-[46%] top-[5%] z-40 font-mono text-[18px] text-violet">+</span>
          <span className="absolute bottom-[26%] right-[4%] z-40 font-mono text-sm text-bone/60">✦</span>
          <Link
            href="/product/third-eye"
            className="absolute bottom-[35%] right-[-1%] z-40 hidden rotate-[8deg] items-center gap-1.5 border border-bone/30 bg-ink/80 px-3 py-2 font-mono text-[8px] uppercase tracking-[0.18em] text-bone backdrop-blur transition-colors hover:border-acid hover:text-acid xl:flex"
          >
            Third Eye — Rs. 70 <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </section>
  );
}
