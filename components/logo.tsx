import Link from "next/link";
import Image from "next/image";
import { clsx } from "clsx";

export function Logo({
  className,
  size = "md",
  onClick
}: {
  className?: string;
  size?: "md" | "lg";
  onClick?: () => void;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="StickyNepal — home"
      className={clsx("group inline-flex shrink-0 items-center gap-2.5", className)}
    >
      <span
        className={clsx(
          "font-gothic leading-[0.8] tracking-tight text-bone transition-colors duration-300 group-hover:text-acid",
          size === "lg" ? "text-[58px] sm:text-[84px]" : "text-[36px] sm:text-[40px]"
        )}
      >
        Sticky
      </span>
      <span className="flex flex-col items-start leading-none">
        <span
          className={clsx(
            "border-b-2 border-acid pb-0.5 font-condensed font-bold uppercase leading-none tracking-[0.2em] text-bone",
            size === "lg" ? "text-[30px] sm:text-[44px]" : "text-[19px] sm:text-[22px]"
          )}
        >
          Nepal
        </span>
        <span
          className={clsx(
            "mt-1 font-mono uppercase tracking-[0.26em] text-ash",
            size === "lg" ? "text-[10px] sm:text-xs" : "text-[7px] sm:text-[8px]"
          )}
        >
          KTM · Est. 2026
        </span>
      </span>
    </Link>
  );
}

export function LogoMark({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/art/brand/logo-mark.svg"
      alt="StickyNepal monogram"
      width={size}
      height={size}
      unoptimized
      className={clsx("shrink-0", className)}
    />
  );
}
