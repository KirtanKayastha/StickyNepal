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
      <span className={clsx(
        "flex items-start whitespace-nowrap font-gothic leading-none tracking-[-.035em] text-bone transition-colors group-hover:text-acid",
        size==="lg"?"text-[58px] sm:text-[84px]":"text-[34px] min-[365px]:text-[39px] sm:text-[47px]"
      )}>
        StickyNepal
        <svg viewBox="0 0 32 32" className="ml-1 mt-[.12em] w-[.3em] fill-acid" aria-hidden="true">
          <path d="M13 0h6v9l6-6 4 4-6 6h9v6h-9l6 6-4 4-6-6v9h-6v-9l-6 6-4-4 6-6H0v-6h9L3 7l4-4 6 6Z" />
        </svg>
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
