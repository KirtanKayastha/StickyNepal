"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="relative flex min-h-[75svh] items-center justify-center overflow-hidden bg-ink px-5 py-24">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute right-1/4 top-1/4 h-80 w-80 rounded-full bg-violet/20 blur-[100px]" />
      <div className="container-x relative max-w-3xl text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-acid">Signal interrupted / 500</p>
        <h1 className="mt-5 font-display text-[clamp(3.4rem,10vw,7.5rem)] uppercase leading-[0.86] text-bone">
          Ink got
          <br />
          <span className="text-outline">smeared.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-lg text-[15px] leading-relaxed text-ash">
          Something broke on our end — not your fault. Nothing in your bag was lost. Give it another shot, or head back
          to safer ground.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={reset} className="btn-acid">
            <RefreshCw className="h-4 w-4" /> Try again
          </button>
          <Link href="/" className="btn-outline">
            <Home className="h-4 w-4" /> Back home
          </Link>
        </div>
      </div>
    </div>
  );
}
