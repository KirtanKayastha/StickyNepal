import { CloudRain, Droplets, ShieldCheck, Sun } from "lucide-react";
import type { DurabilityIcon, DurabilityInfo } from "@/lib/product-display";
import styles from "./durability-strip.module.css";

const ICONS: Record<DurabilityIcon, typeof Droplets> = {
  droplets: Droplets,
  sun: Sun,
  cloudrain: CloudRain,
  shield: ShieldCheck
};

export function DurabilityStrip({ info }: { info: DurabilityInfo }) {
  return (
    <div className={styles.strip} data-product-durability>
      <h3>{info.headline}</h3>
      <ul>
        {info.points.map((point) => {
          const Icon = ICONS[point.icon];
          return (
            <li key={point.label}>
              <p><Icon size={16} aria-hidden="true" /> {point.label}</p>
              <small>{point.detail}</small>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
