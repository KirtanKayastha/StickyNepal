import { clsx } from "clsx";
import type { CSSProperties, ReactNode } from "react";

export function Marquee({
  children,
  duration = 32,
  reverse = false,
  className,
  ariaLabel
}: {
  children: ReactNode;
  duration?: number;
  reverse?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <div
      className={clsx("marquee-wrap relative w-full overflow-hidden", className)}
      role={ariaLabel ? "marquee" : undefined}
      aria-label={ariaLabel}
    >
      <div
        className={clsx("marquee-mask", reverse && "reverse")}
        style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
