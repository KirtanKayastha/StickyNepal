import { LogoMark } from "@/components/logo";

export default function Loading() {
  return (
    <div className="flex min-h-[70svh] flex-col items-center justify-center bg-ink px-6 text-center">
      <div className="relative flex h-28 w-28 items-center justify-center">
        <span className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-violet/60" />
        <LogoMark size={72} className="animate-pulse" />
      </div>
      <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.32em] text-ash">
        Stirring the ink<span className="text-acid">…</span>
      </p>
    </div>
  );
}
