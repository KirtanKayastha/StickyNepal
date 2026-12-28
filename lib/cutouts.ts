import cutouts from "./cutouts.json";
import type { ProductDTO } from "./types";

export type Cutout = { url: string; width: number; height: number; radius: number; badge: boolean };

/** Never substitute demo artwork for a replaced image or an admin upload. */
export function productCutout(product: Pick<ProductDTO,"slug" | "images" | "category">): Cutout | null {
  const { slug, images, category } = product;
  if (!Object.hasOwn(cutouts,slug)) return null;
  const file = category.slug === "band-stickers"
    ? `/art/band-stickers/${slug}-1.png`
    : `/art/products/${slug}-1.svg`;
  if (images[0]?.url !== file) return null;
  const [, , width, height, radius] = cutouts[slug as keyof typeof cutouts];
  return {url:`/art/cutouts/${slug}.webp`,width,height,radius,badge:category.slug==="badges"};
}
