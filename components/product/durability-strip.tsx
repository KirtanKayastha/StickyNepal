import { CloudRain, Droplets, ShieldCheck, Sun } from "lucide-react";
import type { DurabilityIcon, DurabilityInfo } from "@/lib/product-display";

const ICONS: Record<DurabilityIcon, typeof Droplets> = {
  droplets: Droplets,
  sun: Sun,
  cloudrain: CloudRain,
  shield: ShieldCheck
};

export function DurabilityStrip({ info }: { info: DurabilityInfo }) {
  return (
    <div className="mt-6 border border-line bg-coal/80">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <ShieldCheck className="h-4 w-4 shrink-0 text-acid" />
        <p className="font-mono text-[10px] font-bold uppercase leading-relaxed tracking-[0.18em] text-acid">
          {info.headline}
        </p>
      </div>
      <ul className="grid grid-cols-1 gap-px bg-line/60 min-[420px]:grid-cols-2">
        {info.points.map((point) => {
          const Icon = ICONS[point.icon];
          return (
            <li key={point.label} className="bg-coal px-4 py-3.5">
              <p className="flex items-center gap-2 font-condensed text-[17px] font-bold uppercase leading-none tracking-[0.05em] text-bone">
                <Icon className="h-4 w-4 shrink-0 text-violet" /> {point.label}
              </p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-ash">{point.detail}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
