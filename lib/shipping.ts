import { PROVINCES, type Province } from "./constants";

export const FREE_SHIPPING_THRESHOLD_PAISA = Number(process.env.SHIPPING_FREE_THRESHOLD || 2500) * 100;

export const SHIPPING_RATES_PAISA: Record<string, number> = {
  "Bagmati Province": 8000,
  "Gandaki Province": 12000,
  "Lumbini Province": 12000,
  "Madhesh Province": 12000,
  "Koshi Province": 12000,
  "Karnali Province": 18000,
  "Sudurpashchim Province": 18000
};

export const SHIPPING_ESTIMATE_FROM_PAISA = 8000;

export function isProvince(value: string): value is Province {
  return (PROVINCES as readonly string[]).includes(value);
}

/**
 * Shipping is calculated server-side from the order subtotal and province.
 * Orders at or above the free-shipping threshold ship free.
 */
export function calculateShipping(
  subtotalPaisa: number,
  province: string | null | undefined
): number {
  if (subtotalPaisa <= 0) return 0;
  if (subtotalPaisa >= FREE_SHIPPING_THRESHOLD_PAISA) return 0;
  if (province && isProvince(province)) {
    return SHIPPING_RATES_PAISA[province] ?? 12000;
  }
  return SHIPPING_RATES_PAISA["Bagmati Province"];
}

export function shippingLabel(province?: string | null): string {
  if (!province) return "From Rs. 80 · FREE over Rs. 2,500";
  const rate = SHIPPING_RATES_PAISA[province] ?? 12000;
  return `Rs. ${rate / 100} · FREE over Rs. ${FREE_SHIPPING_THRESHOLD_PAISA / 100}`;
}
