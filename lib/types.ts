export type CategoryDTO = {
  id: string;
  name: string;
  slug: string;
  kicker: string | null;
  description: string | null;
  accent: string;
  sortOrder: number;
  productCount?: number;
};

export type ProductImageDTO = {
  id: string;
  url: string;
  alt: string | null;
};

export type ProductVariantDTO = {
  id: string;
  label: string;
  sku: string;
  option1: string | null;
  option2: string | null;
  priceDeltaPaisa: number;
  /** Selling price (SP) per piece for this option. null while the product's price is TBA. */
  pricePaisa: number | null;
  /** Cost price (CP) per piece for this option (falls back to the product CP). Admin-only. */
  costPaisa: number | null;
  isDefault: boolean;
  stock: number;
  lowStockThreshold: number;
  inStock: boolean;
  lowStock: boolean;
};

export type ProductDTO = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  category: CategoryDTO;
  shortDescription: string;
  description: string;
  /** Selling price (SP) per piece for the base option. null = "Price TBA" (to be announced). */
  pricePaisa: number | null;
  /** Cost price (CP) per piece. Admin-only — never render this on the storefront. */
  costPaisa: number | null;
  compareAtPricePaisa: number | null;
  minPricePaisa: number | null;
  maxPricePaisa: number | null;
  /** True when no selling price has been announced yet — the item cannot be bought. */
  priceTba: boolean;
  status: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  specs: Record<string, string>;
  shippingInfo: string | null;
  careInfo: string | null;
  images: ProductImageDTO[];
  variants: ProductVariantDTO[];
  stockTotal: number;
  inStock: boolean;
  createdAt: string;
};

export type CartLineDTO = {
  id: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  categoryName: string;
  categorySlug: string;
  variantId: string | null;
  variantLabel: string | null;
  sku: string;
  unitPricePaisa: number;
  quantity: number;
  maxQuantity: number;
  lineTotalPaisa: number;
  available: boolean;
  /** True when the product is back to "Price TBA" — the line must be removed before checkout. */
  priceTba: boolean;
};

export type CartDTO = {
  id: string;
  items: CartLineDTO[];
  itemCount: number;
  subtotalPaisa: number;
  shippingEstimatePaisa: number;
  totalEstimatePaisa: number;
  freeShippingThresholdPaisa: number;
};

export type PaymentMethodPublic = {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  enabled: boolean;
  reason?: string;
  badge?: string;
  kind: "offline" | "test" | "gateway";
  instructions?: string;
  bankDetails?: string;
};

export type SearchProductDTO = {
  id: string;
  name: string;
  slug: string;
  pricePaisa: number | null;
  priceTba: boolean;
  categoryName: string;
  categorySlug: string;
  image: string;
  isNew: boolean;
  isBestSeller: boolean;
  inStock: boolean;
};
