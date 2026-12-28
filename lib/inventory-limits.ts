export const MAX_STOCK_QUANTITY = 1_000_000;
export const MAX_LOW_STOCK_THRESHOLD = 100_000;

export function parseStockCount(value: string, max = MAX_STOCK_QUANTITY) {
  if (!/^\d+$/.test(value.trim())) return null;
  const quantity = Number(value);
  return Number.isSafeInteger(quantity) && quantity <= max ? quantity : null;
}
