import type { ProductDTO } from "./types";

/**
 * Artwork with important edges (die-cut stickers, badges, full-bleed posters)
 * is shown uncropped with object-fit: contain. Everything else fills its frame.
 */
export function usesContainFit(product: Pick<ProductDTO, "slug" | "category">): boolean {
  return (
    product.category.slug === "band-stickers" ||
    product.category.slug === "stickers" ||
    product.category.slug === "badges" ||
    product.category.slug === "band-posters"
  );
}

export type DurabilityIcon = "droplets" | "sun" | "cloudrain" | "shield";
export type DurabilityPoint = { icon: DurabilityIcon; label: string; detail: string };
export type DurabilityInfo = { headline: string; points: DurabilityPoint[] };

const VINYL_STICKER_POINTS: DurabilityPoint[] = [
  {
    icon: "droplets",
    label: "Waterproof",
    detail: "Sealed laminate — rain, spills and a quick wash wipe straight off."
  },
  {
    icon: "sun",
    label: "Heat-resistant",
    detail: "Colour and adhesive hold up in direct sun and summer heat."
  },
  {
    icon: "cloudrain",
    label: "All-weather",
    detail: "Cold, humidity and monsoon swings won't peel, crack or fade it."
  },
  {
    icon: "shield",
    label: "Indoor + outdoor",
    detail: "Laptop lids, bottles, bike frames, helmets, bumpers — anywhere."
  }
];

/**
 * Weather-resistance callouts shown on the product page for the vinyl lines.
 * Fabrics and paper prints return null (we only claim what the material does).
 */
export function getDurability(product: Pick<ProductDTO, "slug" | "category">): DurabilityInfo | null {
  const category = product.category.slug;

  if (category === "band-stickers" || category === "stickers") {
    return {
      headline: "Built for real life & Nepal's weather",
      points: VINYL_STICKER_POINTS
    };
  }

  if (category === "wallpapers") {
    return {
      headline: "Built for real walls & Nepal's weather",
      points: [
        {
          icon: "droplets",
          label: "Waterproof",
          detail: "Wipe-clean matte laminate — spills, steam and damp cloths are fine."
        },
        {
          icon: "sun",
          label: "Heat-resistant",
          detail: "Heavyweight vinyl that won't curl at the edges in sun or warm rooms."
        },
        {
          icon: "cloudrain",
          label: "All-weather",
          detail: "Humidity and monsoon season won't lift the print or the adhesive."
        },
        {
          icon: "shield",
          label: "Low-glare & scratch-sealed",
          detail: "A protective top layer keeps the artwork sharp through daily life."
        }
      ]
    };
  }

  if (category === "merch" && product.slug.includes("laptop-wrap")) {
    return {
      headline: "Built for daily abuse & the weather",
      points: [
        {
          icon: "droplets",
          label: "Waterproof",
          detail: "Sealed vinyl — coffee drips, rain and damp cloths wipe right off."
        },
        {
          icon: "sun",
          label: "Heat-resistant",
          detail: "Holds its shape and print through hot laptops and summer commutes."
        },
        {
          icon: "cloudrain",
          label: "All-weather",
          detail: "Cold, humidity and temperature swings won't crack or lift the wrap."
        },
        {
          icon: "shield",
          label: "Anti-glare & residue-free",
          detail: "Matte laminate hides scuffs; peels off clean when you want a change."
        }
      ]
    };
  }

  return null;
}
