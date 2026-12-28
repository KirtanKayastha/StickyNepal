import { Marquee } from "../marquee";

const WORDS = ["STICK IT", "WEAR IT", "OWN IT", "EXPRESS YOURSELF", "STICKYNEPAL"];

export function MarqueeBand() {
  return (
    <section aria-label="Stick it. Wear it. Own it. Express yourself. StickyNepal." className="relative overflow-hidden bg-ink py-8 sm:py-10">
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-line" />
      <div className="-mx-[3%] w-[106%] -rotate-[1.4deg] border-y-2 border-ink bg-acid py-3 text-ink shadow-[0_18px_40px_rgba(0,0,0,0.5)] sm:py-4">
        <Marquee duration={30} ariaLabel="Stick it, wear it, own it, express yourself, StickyNepal">
          {WORDS.map((word, i) => (
            <span
              key={word}
              className="flex shrink-0 items-center gap-5 pr-5 font-display text-[clamp(2.5rem,6vw,5.8rem)] uppercase leading-none tracking-[0.02em] sm:gap-8 sm:pr-8"
            >
              <span className={i === WORDS.length - 1 ? "text-outline-ink" : ""}>{word}</span>
              <span className="text-[0.55em] leading-none text-ink/70" aria-hidden="true">
                {i % 2 === 0 ? "✦" : "•"}
              </span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
