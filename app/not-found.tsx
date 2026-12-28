import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[78svh] items-center overflow-hidden bg-ink px-5 py-24 sm:px-8">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -right-24 top-1/2 h-[440px] w-[440px] -translate-y-1/2 rounded-full border border-violet/30" />
      <div className="pointer-events-none absolute -right-10 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full border border-dashed border-lilac/30" />
      <div className="pointer-events-none absolute right-24 top-1/2 h-52 w-52 -translate-y-1/2 rounded-full bg-violet/25 blur-[70px]" />

      <div className="container-x relative">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-acid">Error 404 / Off the map</p>
        <p className="mt-4 select-none font-display text-[clamp(6.5rem,24vw,19rem)] leading-[0.78] text-bone">
          4<span className="text-outline-acid">0</span>4
        </p>
        <div className="mt-2 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h1 className="font-display text-[clamp(2rem,5vw,4rem)] uppercase leading-[0.9] text-bone">
              Lost in space.
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-ash">
              This page drifted off-orbit, got pasted over, or never existed in the first place. The good stuff is still
              exactly where you left it.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/" className="btn-acid">
              <ArrowLeft className="h-4 w-4" /> Back home
            </Link>
            <Link href="/shop" className="btn-outline">
              <Search className="h-4 w-4" /> Browse the collection
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
