import Image from "next/image";
import { clsx } from "clsx";

type BaseProps = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fill?: boolean;
  width?: number;
  height?: number;
};

/**
 * Next/Image wrapper that safely handles local SVG artwork (unoptimized) and
 * admin-entered external URLs, while letting local/Cloudinary raster images be
 * optimized and lazily loaded.
 */
export function ArtImage({
  src,
  alt,
  className,
  sizes,
  priority = false,
  fill = false,
  width,
  height
}: BaseProps) {
  const optimizable = (src.startsWith("/") && !src.endsWith(".svg")) || src.includes("res.cloudinary.com");
  const unoptimized = !optimizable;

  if (fill) {
    return (
      <Image
        src={src || "/art/brand/logo-mark.svg"}
        alt={alt}
        fill
        sizes={sizes || "100vw"}
        priority={priority}
        unoptimized={unoptimized}
        className={clsx(className)}
      />
    );
  }
  return (
    <Image
      src={src || "/art/brand/logo-mark.svg"}
      alt={alt}
      width={width ?? 800}
      height={height ?? 800}
      sizes={sizes}
      priority={priority}
      unoptimized={unoptimized}
      className={clsx(className)}
    />
  );
}
