import Link from "next/link";
import type { ReactNode } from "react";

export function InfoHero({
  label,
  code,
  eyebrow,
  title,
  description,
  accent = "violet"
}: {
  label: string;
  code: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  accent?: "violet" | "acid";
}) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-ink">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-55" />
      <div
        className={`pointer-events-none absolute -right-24 top-0 h-[420px] w-[420px] rounded-full blur-[110px] ${
          accent === "acid" ? "bg-acid/[0.08]" : "bg-violet/25"
        }`}
      />
      <div className="pointer-events-none absolute right-[7%] top-1/2 hidden h-[300px] w-[300px] -translate-y-1/2 lg:block">
        <div className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-lilac/35" />
        <div className="absolute inset-12 rounded-full border border-violet/45" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-5xl text-bone/[0.09]">{code}</span>
        </div>
        <span className="absolute right-3 top-5 font-display text-2xl text-acid">✦</span>
      </div>
      <div className="container-x relative py-9 sm:py-12 lg:py-16">
        <nav aria-label="Breadcrumb" className="mb-7 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
          <Link href="/" className="transition-colors hover:text-acid">
            Home
          </Link>
          <span>/</span>
          <span className="text-bone">{label}</span>
        </nav>
        <p className="eyebrow mb-5 flex items-center gap-2">
          <span className={`h-1.5 w-6 ${accent === "acid" ? "bg-acid" : "bg-violet"}`} /> {eyebrow}
        </p>
        <h1 className="max-w-5xl font-display text-[clamp(3rem,8vw,7.6rem)] uppercase leading-[0.85] tracking-[0.01em] text-bone">
          {title}
        </h1>
        {description && (
          <div className="mt-6 max-w-2xl text-[16px] leading-relaxed text-ash sm:text-[17px]">{description}</div>
        )}
      </div>
    </section>
  );
}
