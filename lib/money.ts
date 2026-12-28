/** All money is handled as integer paisa internally (1 NPR = 100 paisa). */

export function rupeesToPaisa(rupees: number): number {
  return Math.round(rupees * 100);
}

export function formatNPR(paisa: number, opts: { compact?: boolean } = {}): string {
  const rupees = paisa / 100;
  if (opts.compact && Number.isInteger(rupees)) return `Rs. ${rupees.toLocaleString("en-IN")}`;
  return `Rs. ${rupees.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(rupees) ? 0 : 2,
    maximumFractionDigits: 2
  })}`;
}

export function formatNPRPlain(paisa: number): string {
  const rupees = paisa / 100;
  return `Rs. ${rupees.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function paisaToInput(paisa: number): number {
  return Math.round(paisa) / 100;
}

/** Shown wherever a price has not been announced yet. */
export const PRICE_TBA_SHORT = "TBA";
export const PRICE_TBA_LABEL = "Price TBA";

/**
 * Customer-facing label for a price range. `null` means "to be announced".
 * `From Rs. X` when the range spans several prices, `Rs. X` when it doesn't.
 */
export function formatPriceRange(
  minPaisa: number | null | undefined,
  maxPaisa?: number | null
): string {
  if (minPaisa == null) return PRICE_TBA_LABEL;
  const max = maxPaisa ?? minPaisa;
  if (minPaisa === 0 && max === 0) return "FREE";
  if (minPaisa !== max) return `From ${formatNPR(minPaisa)}`;
  return formatNPR(minPaisa);
}

/**
 * Sort helper for "price: low → high / high → low": TBA items (no price yet)
 * always sink to the bottom, regardless of direction.
 */
export function comparePriceForSort(
  a: number | null | undefined,
  b: number | null | undefined,
  direction: "asc" | "desc"
): number {
  const aTba = a == null;
  const bTba = b == null;
  if (aTba && bTba) return 0;
  if (aTba) return 1;
  if (bTba) return -1;
  return direction === "asc" ? a - b : b - a;
}
