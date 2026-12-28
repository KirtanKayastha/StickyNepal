import { z } from "zod";
import { MAX_LOW_STOCK_THRESHOLD, MAX_STOCK_QUANTITY } from "./inventory-limits";
import {
  DISTRICTS_BY_PROVINCE,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PROVINCES,
  type Province
} from "./constants";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(160),
  password: z.string().min(6, "Password is required").max(200)
});

export const cartAddSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1).nullable().optional(),
  quantity: z.coerce.number().int().min(1).max(10).optional().default(1)
});

export const cartUpdateSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.coerce.number().int().min(0).max(10)
});

export const cartRemoveSchema = z.object({
  itemId: z.string().min(1)
});

export const checkoutSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name is required").max(100),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+\-\s()]{7,18}$/, "Enter a valid phone number")
      .refine((v) => v.replace(/\D/g, "").length >= 7, "Enter a valid phone number"),
    email: z.string().trim().email("Enter a valid email address").max(160),
    province: z.enum(PROVINCES, { message: "Choose your province" }),
    district: z.string().trim().min(1, "Choose your district").max(80),
    city: z.string().trim().min(2, "Municipality / city is required").max(100),
    addressLine: z.string().trim().min(8, "Enter your full delivery address").max(320),
    notes: optionalText(500),
    paymentMethod: z.enum(PAYMENT_METHODS, { message: "Choose a payment method" })
  })
  .superRefine((data, ctx) => {
    const districts = DISTRICTS_BY_PROVINCE[data.province as Province] || [];
    if (!districts.includes(data.district)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["district"],
        message: "District must belong to the selected province"
      });
    }
  });

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(160)
});

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES)
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can only contain lowercase letters, numbers and hyphens")
    .max(60),
  kicker: optionalText(80),
  description: optionalText(300),
  accent: z.enum(["violet", "acid", "bone"]).default("violet"),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0)
});

const optionalCurrency = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : v),
  z.coerce.number().min(0).max(1000000).nullable()
);

export const productVariantSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1, "Variant label is required").max(100),
  sku: z.string().trim().min(2, "Variant SKU is required").max(60),
  option1: optionalText(60),
  option2: optionalText(60),
  // May be negative: a smaller option can be cheaper than the base option (e.g. 32 mm vs 58 mm badge).
  priceDeltaRupees: z.coerce.number().min(-1000000).max(1000000).default(0),
  // Cost price (CP) per piece for this option. Blank = fall back to the product's CP.
  costRupees: optionalCurrency,
  stock: z.number().int().min(0).max(MAX_STOCK_QUANTITY).optional(),
  lowStockThreshold: z.number().int().min(0).max(MAX_LOW_STOCK_THRESHOLD).optional(),
  isDefault: z.boolean().default(false)
});

export const productImageSchema = z.object({
  url: z.string().trim().min(3, "Image URL is required").max(500),
  alt: optionalText(200)
});

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(120),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can only contain lowercase letters, numbers and hyphens")
      .max(120),
    sku: z.string().trim().min(2, "SKU is required").max(60),
    categoryId: z.string().min(1, "Choose a category"),
    shortDescription: z.string().trim().min(10, "Short description needs at least 10 characters").max(240),
    description: z.string().trim().min(20, "Description needs at least 20 characters").max(6000),
    // Selling price (SP) per piece. Ignored when priceTba is true.
    priceRupees: optionalCurrency,
    // Cost price (CP) per piece. Optional — blank means "not set / TBA".
    costRupees: optionalCurrency,
    // When true the product shows "Price TBA" (to be announced) and cannot be bought.
    priceTba: z.boolean().default(false),
    compareAtPriceRupees: optionalCurrency,
    status: z.enum(["ACTIVE", "DRAFT", "ARCHIVED"]).default("ACTIVE"),
    isFeatured: z.boolean().default(false),
    isBestSeller: z.boolean().default(false),
    isNew: z.boolean().default(false),
    specs: z.array(z.object({ key: z.string().trim().min(1).max(60), value: z.string().trim().min(1).max(300) })).max(20).default([]),
    shippingInfo: optionalText(1000),
    careInfo: optionalText(1000),
    images: z.array(productImageSchema).min(1, "Add at least one product image").max(10),
    variants: z.array(productVariantSchema).min(1, "Add at least one variant or option").max(40)
  })
  .superRefine((data, ctx) => {
    const skus = data.variants.map((v) => v.sku.toUpperCase());
    if (new Set(skus).size !== skus.length) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["variants"], message: "Variant SKUs must be unique" });
    }
    if (!data.priceTba) {
      if (data.priceRupees == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["priceRupees"],
          message: "Enter a selling price (SP) in NPR, or switch on “Price TBA”."
        });
      } else {
        data.variants.forEach((v, i) => {
          if (data.priceRupees! + v.priceDeltaRupees < 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["variants", i, "priceDeltaRupees"],
              message: `Variant ${i + 1}: price difference cannot make the selling price negative.`
            });
          }
        });
      }
    }
  });

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  subject: z.string().trim().min(2).max(120),
  message: z.string().trim().min(10).max(2000)
});
