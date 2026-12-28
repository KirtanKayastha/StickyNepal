// Canonical site URL: explicit env var first, then Render's public URL (server-side
// runtime fallback so metadata/sitemap/OG tags are correct even before NEXT_PUBLIC_SITE_URL
// is configured), then localhost for development.
const canonicalUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  "http://localhost:3000"
).replace(/\/+$/, "");

export const SITE = {
  name: "StickyNepal",
  tagline: "STICK IT. WEAR IT. LIVE IT.",
  description:
    "StickyNepal is an independent art and experimental merch label from Kathmandu — unofficial fan-made band stickers lead the line, alongside original vinyl stickers, pin badges, streetwear, posters, large-format wall murals and laptop wraps.",
  url: canonicalUrl,
  email: "stickynepal@gmail.com",
  city: "Kathmandu, Nepal",
  instagram: "https://www.instagram.com/stickynepal/",
  tiktok: "https://www.tiktok.com/",
  facebook: "https://www.facebook.com/"
};

export const CATEGORY_SLUGS = [
  "band-stickers",
  "stickers",
  "badges",
  "merch",
  "posters",
  "band-posters",
  "wallpapers"
] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export const CATEGORY_COPY: Record<
  string,
  { name: string; kicker: string; blurb: string; accent: string; image: string; index: string }
> = {
  "band-stickers": {
    name: "Band Stickers",
    kicker: "01 / THE FLAGSHIP LINE",
    blurb: "Unofficial fan-made tribute stickers for the music-obsessed. Waterproof, heat-resistant die-cut vinyl — Prism, The Wall, psychedelic collage — matte or holographic. Prices to be announced (TBA).",
    accent: "#B7FF45",
    image: "/art/band-stickers/pink-floyd-prism-sticker-1.png",
    index: "01"
  },
  stickers: {
    name: "Stickers",
    kicker: "02 / DIE-CUT & DANGEROUS",
    blurb: "Single waterproof, heat-resistant vinyl stickers at Rs. 70 per piece. 12-piece sheets and custom stickers available too.",
    accent: "#8052A5",
    image: "/art/products/third-eye-1.svg",
    index: "02"
  },
  badges: {
    name: "Badges",
    kicker: "03 / PIN HARD",
    blurb: "Hard-enamel pin badges, zero small talk. 58 mm at Rs. 200, 32 mm at Rs. 100.",
    accent: "#B7FF45",
    image: "/art/products/chaos-club-1.svg",
    index: "03"
  },
  merch: {
    name: "Merch",
    kicker: "04 / WEARABLE ART",
    blurb: "Heavyweight tees, hoodies, carry-all canvas and laptop wraps built for the long haul. Prices to be announced (TBA).",
    accent: "#E8E1D4",
    image: "/art/products/experimental-art-hoodie-1.svg",
    index: "04"
  },
  posters: {
    name: "Posters",
    kicker: "05 / WALL POWER",
    blurb: "Archival 12 × 18 in prints for blank walls and louder rooms — Rs. 200 per piece.",
    accent: "#8052A5",
    image: "/art/products/the-third-eye-1.svg",
    index: "05"
  },
  "band-posters": {
    name: "Band Posters",
    kicker: "06 / THE BOOTLEG WALL",
    blurb: "Unofficial, fan-made tribute posters for walls that worship sound. Printed to order. Prices to be announced (TBA).",
    accent: "#8052A5",
    image: "/art/band-posters/pink-floyd-psychedelic.jpg",
    index: "06"
  },
  wallpapers: {
    name: "Wallpapers",
    kicker: "07 / FULL-WALL ART",
    blurb: "Large-format peel & stick wall murals for cafés, studios and bedrooms. Waterproof, wipe-clean, heat-resistant — printed to order. Prices to be announced (TBA).",
    accent: "#B7FF45",
    image: "/art/wallpapers/purple-dimension-scene.png",
    index: "07"
  }
};

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED"
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_COPY: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled"
};

export const PAYMENT_STATUSES = [
  "PENDING",
  "AWAITING_VERIFICATION",
  "PAID",
  "FAILED",
  "REFUNDED",
  "CANCELLED"
] as const;

export const PAYMENT_METHODS = ["COD", "ESEWA", "KHALTI", "BANK_TRANSFER", "TEST"] as const;
export type PaymentMethodId = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_COPY: Record<string, string> = {
  COD: "Cash on Delivery",
  ESEWA: "eSewa",
  KHALTI: "Khalti",
  BANK_TRANSFER: "Bank Transfer",
  TEST: "Test Checkout (Dev)"
};

export const PROVINCES = [
  "Koshi Province",
  "Madhesh Province",
  "Bagmati Province",
  "Gandaki Province",
  "Lumbini Province",
  "Karnali Province",
  "Sudurpashchim Province"
] as const;

export type Province = (typeof PROVINCES)[number];

export const DISTRICTS_BY_PROVINCE: Record<Province, string[]> = {
  "Koshi Province": [
    "Bhojpur", "Dhankuta", "Ilam", "Jhapa", "Khotang", "Morang", "Okhaldhunga",
    "Panchthar", "Sankhuwasabha", "Solukhumbu", "Sunsari", "Taplejung", "Terhathum", "Udayapur"
  ],
  "Madhesh Province": ["Bara", "Dhanusha", "Mahottari", "Parsa", "Rautahat", "Saptari", "Sarlahi", "Siraha"],
  "Bagmati Province": [
    "Bhaktapur", "Chitwan", "Dhading", "Dolakha", "Kathmandu", "Kavrepalanchok", "Lalitpur",
    "Makwanpur", "Nuwakot", "Ramechhap", "Rasuwa", "Sindhuli", "Sindhupalchok"
  ],
  "Gandaki Province": [
    "Baglung", "Gorkha", "Kaski", "Lamjung", "Manang", "Mustang", "Myagdi", "Nawalpur",
    "Parbat", "Syangja", "Tanahun"
  ],
  "Lumbini Province": [
    "Arghakhanchi", "Banke", "Bardiya", "Dang", "Gulmi", "Kapilvastu", "Palpa", "Parasi",
    "Pyuthan", "Rolpa", "Rukum East", "Rupandehi"
  ],
  "Karnali Province": [
    "Dailekh", "Dolpa", "Humla", "Jajarkot", "Jumla", "Kalikot", "Mugu", "Rukum West", "Salyan", "Surkhet"
  ],
  "Sudurpashchim Province": [
    "Achham", "Baitadi", "Bajhang", "Bajura", "Dadeldhura", "Darchula", "Doti", "Kailali", "Kanchanpur"
  ]
};

export const SIZE_GUIDE = {
  tees: [
    { size: "S", chest: '38"', length: '27"' },
    { size: "M", chest: '40"', length: '28"' },
    { size: "L", chest: '42"', length: '29"' },
    { size: "XL", chest: '44"', length: '30"' },
    { size: "XXL", chest: '46"', length: '31"' }
  ],
  hoodies: [
    { size: "M", chest: '42"', length: '28"' },
    { size: "L", chest: '44"', length: '29"' },
    { size: "XL", chest: '46"', length: '30"' },
    { size: "XXL", chest: '48"', length: '31"' }
  ]
};

export const SUGGESTED_SEARCHES = ["Band Stickers", "Pink Floyd", "Prism Sticker", "Third Eye", "Band Posters", "Hoodie", "Wall Mural", "Laptop Wrap"];
