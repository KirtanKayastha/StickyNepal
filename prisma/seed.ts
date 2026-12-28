import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const R = (rupees: number) => Math.round(rupees * 100);

type SeedVariant = {
  label: string;
  sku: string;
  option1?: string;
  option2?: string;
  priceDeltaPaisa?: number;
  /** Cost price (CP) per piece for this option, in rupees. Omit to inherit the product CP. */
  cost?: number;
  isDefault?: boolean;
  inventory?: { quantity: number; lowStockThreshold?: number };
};

type SeedProduct = {
  name: string;
  slug: string;
  sku: string;
  category: string;
  shortDescription: string;
  description: string;
  /**
   * Selling price (SP) per piece, in rupees. Omit (or null) for "Price TBA" —
   * the product stays visible but cannot be bought until a price is announced.
   */
  price?: number | null;
  /** Cost price (CP) per piece, in rupees. Admin-only; omit when not known yet (TBA). */
  cost?: number;
  compareAtPrice?: number;
  status?: "ACTIVE" | "DRAFT";
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNew?: boolean;
  specs: Record<string, string>;
  shippingInfo?: string;
  careInfo?: string;
  images: string[];
  variants: SeedVariant[];
};

const SHIPPING_PHYSICAL =
  "Dispatched from Kathmandu within 2–4 working days. Delivery across Nepal usually takes 1–3 days inside the valley and 3–7 days outside. Free shipping on physical orders over Rs. 2,500.";
const SHIPPING_POSTER =
  "Printed to order and dispatched from Kathmandu within 3–5 working days. Rolled in a rigid kraft tube. Delivery across Nepal usually takes 1–3 days inside the valley and 3–7 days outside. Free shipping on orders over Rs. 2,500.";
const SHIPPING_MURAL =
  "Printed to order and dispatched from Kathmandu within 4–6 working days. Each mural ships rolled in a rigid protective tube with a smoothing card. Delivery across Nepal usually takes 1–3 days inside the valley and 3–7 days outside. Free shipping on orders over Rs. 2,500.";
const SHIPPING_WRAP =
  "Dispatched from Kathmandu within 2–4 working days, flat-packed in a rigid mailer with a prep wipe and smoothing card. Delivery across Nepal usually takes 1–3 days inside the valley and 3–7 days outside. Free shipping on orders over Rs. 2,500.";

const variantsForSizes = (
  baseSku: string,
  code: string,
  color: string,
  colorCode: string,
  sizes: string[],
  qtys: number[]
): SeedVariant[] =>
  sizes.map((size, i) => ({
    label: `${color} / ${size}`,
    sku: `${baseSku}-${colorCode}-${size}`,
    option1: color,
    option2: size,
    priceDeltaPaisa: 0,
    isDefault: i === 0,
    inventory: { quantity: qtys[i] ?? 5, lowStockThreshold: 5 }
  }));

const bandStickerNote = "Unofficial fan-made tribute sticker — not affiliated with or endorsed by the band.";

// Weather-resistance specs shared by every vinyl sticker (band stickers + original stickers).
const VINYL_DURABILITY = {
  Waterproof: "Yes — sealed laminate; rain, spills and a quick wash wipe straight off",
  "Heat-resistant": "Yes — colour and adhesive hold up in direct sun and summer heat",
  Weatherproof: "Yes — indoor & outdoor; cold, humidity and weather swings won't peel, crack or fade it"
} as const;

const products: SeedProduct[] = [
  /* ───────────── BAND STICKERS (the flagship line — unofficial fan-made tribute stickers) ───────────── */
  {
    name: "Pink Floyd — Prism Sticker",
    slug: "pink-floyd-prism-sticker",
    sku: "SN-BST-001",
    category: "band-stickers",
    shortDescription: "A black circular badge with the white-outline prism and a spectrum beam. The flagship sticker.",
    description:
      "The one everybody asks for first. A glossy black circle with a sharp white-outline prism at its heart — light enters from the left, bends through the glass, and throws a full spectrum across the lower right. PINK FLOYD curves around the bottom in heavy condensed caps.\n\nA thick die-cut vinyl sticker sealed with a waterproof, heat-resistant laminate. Rain, spills, direct sun and Nepal's weather swings won't peel, crack or fade it — it survives laptop lids, bike frames, water bottles and hostel bunk beds. Go matte for an inked look, or holographic so the spectrum actually moves when you tilt it.\n\nUnofficial fan-made tribute sticker. Not affiliated with or endorsed by the band.",
    // Selling price (SP) and cost price (CP) to be announced.
    isFeatured: true,
    isBestSeller: true,
    isNew: true,
    specs: {
      Dimensions: "7.5 cm diameter (3 in)",
      Finish: "Matte vinyl or holographic laminate",
      Material: "UV-resistant die-cut vinyl",
      ...VINYL_DURABILITY,
      Variations: "Matte Vinyl / Holographic",
      Note: bandStickerNote
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/band-stickers/pink-floyd-prism-sticker-1.png", "/art/band-stickers/pink-floyd-prism-sticker-2.png"],
    variants: [
      { label: "Matte Vinyl", sku: "SN-BST-001-MATTE", option1: "Matte Vinyl", isDefault: true, inventory: { quantity: 80, lowStockThreshold: 10 } },
      { label: "Holographic", sku: "SN-BST-001-HOLO", option1: "Holographic", inventory: { quantity: 44, lowStockThreshold: 10 } }
    ]
  },
  {
    name: "Pink Floyd — Psychedelic Collage Sticker",
    slug: "pink-floyd-psychedelic-sticker",
    sku: "SN-BST-002",
    category: "band-stickers",
    shortDescription: "Pink bubble type, cut-out portraits and staring mask eyes. Maximum collage, zero calm.",
    description:
      "A pocket-sized version of our loudest poster. Giant pink bubble letters spell PINK FLOYD across the middle while cut-out 70s portraits, white starbursts, a tiny prism and a pair of wide grey mask eyes crowd in from every edge. Saturated purples, reds and sky blue — pure cut-and-paste psychedelia.\n\nHeavy die-cut vinyl with a waterproof, heat-resistant laminate and a bone sticker border that holds the riot together — sun, rain and weather swings won't touch the print. Best on a flat laptop lid or a guitar case that needs more noise.\n\nUnofficial fan-made tribute sticker. Not affiliated with or endorsed by the band.",
    isFeatured: true,
    isNew: true,
    specs: {
      Dimensions: "9 × 11 cm (3.5 × 4.3 in)",
      Finish: "Matte vinyl or holographic laminate",
      Material: "UV-resistant die-cut vinyl",
      ...VINYL_DURABILITY,
      Variations: "Matte Vinyl / Holographic",
      Note: bandStickerNote
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/band-stickers/pink-floyd-psychedelic-sticker-1.png", "/art/band-stickers/pink-floyd-psychedelic-sticker-2.png"],
    variants: [
      { label: "Matte Vinyl", sku: "SN-BST-002-MATTE", option1: "Matte Vinyl", isDefault: true, inventory: { quantity: 52, lowStockThreshold: 8 } },
      { label: "Holographic", sku: "SN-BST-002-HOLO", option1: "Holographic", inventory: { quantity: 27, lowStockThreshold: 8 } }
    ]
  },
  {
    name: "Pink Floyd — The Wall Sticker",
    slug: "pink-floyd-wall-sticker",
    sku: "SN-BST-003",
    category: "band-stickers",
    shortDescription: "Grey bricks, crossed marching hammers and THE WALL in condensed caps. Built to be slapped on.",
    description:
      "A dark grey brick wall stamped like a postage stamp, with a bone-white circular emblem of two crossed marching hammers and THE WALL set heavy across the bottom. Photocopy grit, a thin acid outline and nothing cute about it.\n\nThe rectangular die-cut shape makes it easy to line up on a laptop corner, a notebook cover or the back of a helmet. Waterproof, heat-resistant laminate; clean peel, no residue — rain, sun and cold don't faze it.\n\nUnofficial fan-made tribute sticker. Not affiliated with or endorsed by the band.",
    isFeatured: true,
    isBestSeller: true,
    specs: {
      Dimensions: "9 × 7 cm (3.5 × 2.8 in)",
      Finish: "Matte vinyl or holographic laminate",
      Material: "UV-resistant die-cut vinyl",
      ...VINYL_DURABILITY,
      Variations: "Matte Vinyl / Holographic",
      Note: bandStickerNote
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/band-stickers/pink-floyd-wall-sticker-1.png", "/art/band-stickers/pink-floyd-wall-sticker-2.png"],
    variants: [
      { label: "Matte Vinyl", sku: "SN-BST-003-MATTE", option1: "Matte Vinyl", isDefault: true, inventory: { quantity: 64, lowStockThreshold: 10 } },
      { label: "Holographic", sku: "SN-BST-003-HOLO", option1: "Holographic", inventory: { quantity: 30, lowStockThreshold: 10 } }
    ]
  },
  {
    name: "Pink Floyd — Dark Collage Sticker",
    slug: "pink-floyd-dark-collage-sticker",
    sku: "SN-BST-004",
    category: "band-stickers",
    shortDescription: "Spinning vinyl, cassettes, prism beams and a burning handshake — the whole record shelf in one sticker.",
    description:
      "A maximalist collage of everything that makes a record collection feel like home: glossy vinyl discs, a cassette tape, rainbow beams bent through a prism, a handshake in flames and cut-out PINK FLOYD lettering. Warm cream, deep black and small electric hits of colour.\n\nPrinted on UV-resistant vinyl with a waterproof, heat-resistant satin laminate, die-cut around the artwork with a bone border. Rain, sun and weather changes won't dull it; it looks sharp on black tech and even sharper on a beat-up flight case.\n\nUnofficial fan-made tribute sticker. Not affiliated with or endorsed by the band.",
    isFeatured: true,
    isNew: true,
    specs: {
      Dimensions: "8 × 11 cm (3.1 × 4.3 in)",
      Finish: "Matte vinyl or holographic laminate",
      Material: "UV-resistant die-cut vinyl",
      ...VINYL_DURABILITY,
      Variations: "Matte Vinyl / Holographic",
      Note: bandStickerNote
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/band-stickers/pink-floyd-dark-collage-sticker-1.png", "/art/band-stickers/pink-floyd-dark-collage-sticker-2.png"],
    variants: [
      { label: "Matte Vinyl", sku: "SN-BST-004-MATTE", option1: "Matte Vinyl", isDefault: true, inventory: { quantity: 46, lowStockThreshold: 8 } },
      { label: "Holographic", sku: "SN-BST-004-HOLO", option1: "Holographic", inventory: { quantity: 22, lowStockThreshold: 8 } }
    ]
  },
  {
    name: "Pink Floyd — Zine Wall Sticker",
    slug: "pink-floyd-zine-sticker",
    sku: "SN-BST-005",
    category: "band-stickers",
    shortDescription: "Monochrome photocopy zine energy: prism, brick stencil, halftone grain, one acid dot.",
    description:
      "Black-and-white, blown out and proud of it. Our zine-wall poster shrunk into a rectangular sticker: a stark outline prism splitting monochrome beams, a brick-wall stencil, grainy halftone texture, a chunky serif PINK FLOYD headline and a single acid-green dot for the only colour in the room.\n\nFor minimalists who still like noise. High-contrast print on matte vinyl, sealed against water, heat, rain and scratches — the weather can't touch it.\n\nUnofficial fan-made tribute sticker. Not affiliated with or endorsed by the band.",
    isFeatured: true,
    specs: {
      Dimensions: "8 × 11 cm (3.1 × 4.3 in)",
      Finish: "Matte vinyl or holographic laminate",
      Material: "UV-resistant die-cut vinyl",
      ...VINYL_DURABILITY,
      Variations: "Matte Vinyl / Holographic",
      Note: bandStickerNote
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/band-stickers/pink-floyd-zine-sticker-1.png", "/art/band-stickers/pink-floyd-zine-sticker-2.png"],
    variants: [
      { label: "Matte Vinyl", sku: "SN-BST-005-MATTE", option1: "Matte Vinyl", isDefault: true, inventory: { quantity: 34, lowStockThreshold: 8 } },
      { label: "Holographic", sku: "SN-BST-005-HOLO", option1: "Holographic", inventory: { quantity: 18, lowStockThreshold: 8 } }
    ]
  },
  {
    name: "Pink Floyd — London Street Sticker",
    slug: "pink-floyd-street-sticker",
    sku: "SN-BST-006",
    category: "band-stickers",
    shortDescription: "Four figures in long coats outside a London hotel. Warm film grain and a heavy serif title.",
    description:
      "The quietest sticker on the board. Four silhouetted figures in long coats stand outside an old London hotel doorway, washed in warm sepia film tones with an oversized bone-white serif PINK FLOYD title across the top. Less collage, more classic record-sleeve restraint.\n\nA rectangular die-cut vinyl sticker with a waterproof, heat-resistant matte laminate that keeps the film grain soft through rain, sun and spills. Good on a notebook, a turntable plinth or a hard-shell suitcase.\n\nUnofficial fan-made tribute sticker. Not affiliated with or endorsed by the band.",
    isFeatured: true,
    isNew: true,
    specs: {
      Dimensions: "8 × 11 cm (3.1 × 4.3 in)",
      Finish: "Matte vinyl or holographic laminate",
      Material: "UV-resistant die-cut vinyl",
      ...VINYL_DURABILITY,
      Variations: "Matte Vinyl / Holographic",
      Note: bandStickerNote
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/band-stickers/pink-floyd-street-sticker-1.png", "/art/band-stickers/pink-floyd-street-sticker-2.png"],
    variants: [
      { label: "Matte Vinyl", sku: "SN-BST-006-MATTE", option1: "Matte Vinyl", isDefault: true, inventory: { quantity: 38, lowStockThreshold: 8 } },
      { label: "Holographic", sku: "SN-BST-006-HOLO", option1: "Holographic", inventory: { quantity: 16, lowStockThreshold: 8 } }
    ]
  },

  /* ───────────── STICKERS ───────────── */
  {
    name: "Third Eye",
    slug: "third-eye",
    sku: "SN-STK-001",
    category: "stickers",
    shortDescription: "A celestial all-seeing eye in violet linework. For laptops that have seen things.",
    description:
      "Our signature emblem, cut into a heavy-duty die-cut vinyl sticker. An ornate eye sits inside a triangle, wrapped in orbital rings and night-blooming petals. Printed with rich violet and acid-green accents on a deep black field, then sealed with a waterproof, heat-resistant laminate that shrugs off rain, spills, sun, scratches and laptop-lid abuse.\n\nChoose matte for an inked-paper finish, or holographic for a shifting foil sheen that catches every angle of the room.",
    // Single stickers: SP Rs. 70 per piece. Cost price (CP) to be announced.
    price: 70,
    isFeatured: true,
    isBestSeller: true,
    isNew: true,
    specs: {
      Dimensions: "8 × 8 cm (3.2 × 3.2 in)",
      Finish: "Matte vinyl or holographic laminate",
      Material: "UV-resistant die-cut vinyl",
      ...VINYL_DURABILITY,
      Variations: "Matte Vinyl / Holographic"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/products/third-eye-1.svg", "/art/products/third-eye-2.svg"],
    variants: [
      { label: "Matte Vinyl", sku: "SN-STK-001-MATTE", option1: "Matte Vinyl", isDefault: true, inventory: { quantity: 64 } },
      { label: "Holographic", sku: "SN-STK-001-HOLO", option1: "Holographic", inventory: { quantity: 31 } }
    ]
  },
  {
    name: "Total Chaos",
    slug: "total-chaos",
    sku: "SN-STK-002",
    category: "stickers",
    shortDescription: "Loud, photocopied, unapologetic. A punk-zine collage for your messiest surface.",
    description:
      "A stolen photocopy from the wall of a venue that probably doesn't exist anymore. Heavy condensed type, a halftone sun-eye, a lightning bolt and a barcode — stacked, rotated and slightly unhinged. Total Chaos is for the laptop lid, the water bottle or the back of the sketchbook that refuses to be minimal.\n\nThe die-cut bone border keeps the whole riot contained. Almost. Sealed waterproof and heat-resistant, so rain, sun and weather swings can't peel, crack or fade it.",
    price: 70,
    isBestSeller: true,
    isFeatured: true,
    specs: {
      Dimensions: "10 × 9 cm (4 × 3.5 in)",
      Finish: "Matte vinyl or holographic laminate",
      Material: "UV-resistant die-cut vinyl",
      ...VINYL_DURABILITY,
      Variations: "Matte Vinyl / Holographic"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/products/total-chaos-1.svg", "/art/products/total-chaos-2.svg"],
    variants: [
      { label: "Matte Vinyl", sku: "SN-STK-002-MATTE", option1: "Matte Vinyl", isDefault: true, inventory: { quantity: 48 } },
      { label: "Holographic", sku: "SN-STK-002-HOLO", option1: "Holographic", inventory: { quantity: 22 } }
    ]
  },
  {
    name: "Lost in Space",
    slug: "lost-in-space",
    sku: "SN-STK-003",
    category: "stickers",
    shortDescription: "A ringed violet planet and one small wandering astronaut. Deep-field series.",
    description:
      "A love letter to late-night sci-fi paperbacks and glow-in-the-dark ceiling stars. A violet ringed planet floats in a star-choked navy field while a tiny astronaut drifts off-tether. Acid green rings and a bone-white die-cut edge keep it sharp on dark surfaces.\n\nDesigned to sit perfectly on 13-inch laptops, hard-shell suitcases or the back of a phone case — anywhere you need a reminder that getting a little lost is part of the plan. The waterproof, heat-resistant laminate handles rain, sun and weather swings without peeling or fading.",
    price: 70,
    isFeatured: true,
    specs: {
      Dimensions: "9 × 9 cm (3.5 × 3.5 in)",
      Finish: "Matte vinyl or holographic laminate",
      Material: "UV-resistant die-cut vinyl",
      ...VINYL_DURABILITY,
      Variations: "Matte Vinyl / Holographic"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/products/lost-in-space-1.svg", "/art/products/lost-in-space-2.svg"],
    variants: [
      { label: "Matte Vinyl", sku: "SN-STK-003-MATTE", option1: "Matte Vinyl", isDefault: true, inventory: { quantity: 37 } },
      { label: "Holographic", sku: "SN-STK-003-HOLO", option1: "Holographic", inventory: { quantity: 14 } }
    ]
  },
  {
    name: "Mind Control",
    slug: "mind-control",
    sku: "SN-STK-004",
    category: "stickers",
    shortDescription: "Hypnotic rings, a radioactive iris and a warning you'll ignore: do not look away.",
    description:
      "Concentric violet and acid-green wedges spiral into a single staring eye. We printed this one circular because squares felt too reasonable. The waterproof, heat-resistant satin laminate gives the acid green a low electric hum under daylight and a clean punch under screen glow — rain and summer sun won't dull it.\n\nStick it somewhere people will accidentally make eye contact. Then enjoy the silence.",
    price: 70,
    isNew: true,
    specs: {
      Dimensions: "8.5 cm diameter (3.3 in)",
      Finish: "Matte vinyl or holographic foil laminate",
      Material: "UV-resistant die-cut vinyl",
      ...VINYL_DURABILITY,
      Variations: "Matte Vinyl / Holo Foil"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/products/mind-control-1.svg", "/art/products/mind-control-2.svg"],
    variants: [
      { label: "Matte Vinyl", sku: "SN-STK-004-MATTE", option1: "Matte Vinyl", isDefault: true, inventory: { quantity: 42 } },
      { label: "Holo Foil", sku: "SN-STK-004-HOLO", option1: "Holo Foil", inventory: { quantity: 18 } }
    ]
  },
  {
    name: "No Signal",
    slug: "no-signal",
    sku: "SN-STK-005",
    category: "stickers",
    shortDescription: "Glitch bars, a dead-channel eye and a blunt reminder to log off.",
    description:
      "A broadcast from the wrong side of the antenna. No Signal wears its broken-transmission design like a badge: acid glitch bars, a deep violet iris and oversized outline type that looks best under a grainy lamp.\n\nA gentle middle finger to notifications, group chats and always-on culture. Slap it on the laptop you close at 9pm — the waterproof, heat-resistant vinyl doesn't care about rain, sun or weather swings.",
    price: 70,
    isBestSeller: true,
    specs: {
      Dimensions: "10 × 9.5 cm (4 × 3.7 in)",
      Finish: "Matte vinyl or holographic laminate",
      Material: "UV-resistant die-cut vinyl",
      ...VINYL_DURABILITY,
      Variations: "Matte Vinyl / Holographic"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/products/no-signal-1.svg", "/art/products/no-signal-2.svg"],
    variants: [
      { label: "Matte Vinyl", sku: "SN-STK-005-MATTE", option1: "Matte Vinyl", isDefault: true, inventory: { quantity: 53 } },
      { label: "Holographic", sku: "SN-STK-005-HOLO", option1: "Holographic", inventory: { quantity: 20 } }
    ]
  },
  {
    name: "Stay Weird",
    slug: "stay-weird",
    sku: "SN-STK-006",
    category: "stickers",
    shortDescription: "A three-eyed linocut creature with crooked teeth and a simple message.",
    description:
      "Carved like a basement print-block and inked in bone, black and violet. Stay Weird is our anti-uniform sticker: three eyes, a lopsided grin, antennae tipped with stars and zero interest in fitting in.\n\nUse it to mark your territory — your sketchbook, your hard drive, your hostel bunk. Sealed waterproof and heat-resistant, so rain, sun and weather changes leave it exactly as weird. The holographic version swaps the bone base for a full-foil riot.",
    price: 70,
    isNew: true,
    specs: {
      Dimensions: "10 × 9.5 cm (4 × 3.7 in)",
      Finish: "Matte vinyl or holographic laminate",
      Material: "UV-resistant die-cut vinyl",
      ...VINYL_DURABILITY,
      Variations: "Matte Vinyl / Holo Foil"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/products/stay-weird-1.svg", "/art/products/stay-weird-2.svg"],
    variants: [
      { label: "Matte Vinyl", sku: "SN-STK-006-MATTE", option1: "Matte Vinyl", isDefault: true, inventory: { quantity: 40 } },
      { label: "Holo Foil", sku: "SN-STK-006-HOLO", option1: "Holo Foil", inventory: { quantity: 17 } }
    ]
  },
  {
    name: "Sticker Sheet — 12-Piece",
    slug: "sticker-sheet-12",
    sku: "SN-STK-007",
    category: "stickers",
    shortDescription: "Twelve kiss-cut vinyl stickers on one sheet — all six designs in matte and holographic. Price to be announced.",
    description:
      "The whole StickyNepal sticker universe on one sheet. Twelve kiss-cut vinyl stickers — Third Eye, Total Chaos, Lost in Space, Mind Control, No Signal and Stay Weird — each printed once in matte and once in holographic / holo foil, so you can split the sheet with friends or keep the lot for your laptop, bottle, notebook and hostel bunk.\n\nSame heavy die-cut vinyl as our singles, sealed with a waterproof, heat-resistant laminate that shrugs off rain, spills, direct sun and Nepal's weather swings.\n\nPrice for the 12-piece sheet is to be announced (TBA). Want a sheet of your own artwork instead? Custom stickers are available — email stickynepal@gmail.com with your design, size and quantity for a quote.",
    // SP is TBA for now — the 12-piece sheet cannot be ordered until a price is announced.
    cost: 350, // CP per 12-piece sheet (Rs. 350)
    isNew: true,
    specs: {
      Contents: "12 kiss-cut stickers on one sheet — six designs in matte + holographic / holo foil",
      Finish: "Matte vinyl and holographic / holo foil",
      Material: "UV-resistant die-cut vinyl",
      ...VINYL_DURABILITY,
      Custom: "Custom stickers available — email stickynepal@gmail.com with artwork, size and quantity for a quote"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/products/sticker-sheet-12-1.svg", "/art/products/sticker-sheet-12-2.svg"],
    variants: [
      { label: "12-Piece Sheet", sku: "SN-STK-007-SHEET", option1: "12-Piece Sheet", isDefault: true, inventory: { quantity: 40, lowStockThreshold: 8 } }
    ]
  },

  /* ───────────── BADGES ───────────── */
  {
    name: "Chaos Club",
    slug: "chaos-club",
    sku: "SN-BDG-001",
    category: "badges",
    shortDescription: "Acid checkerboard, hard enamel and a membership you can't cancel.",
    description:
      "The official pin of people whose desk looks like a crime scene and whose calendar is a suggestion. A hard-enamel badge with acid-green checker bands, a razor-cut starburst and heavy bone type on black.\n\nPick the classic 58 mm badge or the pocket-sized 32 mm one. Finished with a smooth epoxy dome and a sturdy safety-pin back with rubber clutch. Pin it to a bag strap, jacket lapel or the tote you carry everything in.",
    // Badges: 58 mm — CP Rs. 100 / SP Rs. 200; 32 mm — CP Rs. 50 / SP Rs. 100.
    price: 200,
    cost: 100,
    isFeatured: true,
    isBestSeller: true,
    specs: {
      Diameter: "58 mm or 32 mm",
      Finish: "Hard enamel with epoxy dome",
      "Pin type": "Safety pin with rubber clutch",
      Material: "Zinc alloy",
      Variations: "58 mm / 32 mm"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/products/chaos-club-1.svg", "/art/products/chaos-club-2.svg"],
    variants: [
      { label: "58 mm", sku: "SN-BDG-001-58", option1: "58 mm", isDefault: true, inventory: { quantity: 28 } },
      { label: "32 mm", sku: "SN-BDG-001-32", option1: "32 mm", priceDeltaPaisa: R(-100), cost: 50, inventory: { quantity: 12 } }
    ]
  },
  {
    name: "No Rules",
    slug: "no-rules",
    sku: "SN-BDG-002",
    category: "badges",
    shortDescription: "Acid green, brutal type and a checklist with nothing on it.",
    description:
      "High-visibility acid enamel with black hazard stripes and a typographic two-finger salute. NO in solid black, RULES dragged behind it in outline. The gunmetal rim keeps the neon from feeling polite.\n\nAvailable as a 58 mm statement badge or a compact 32 mm one — small enough for a collar, loud enough to start a conversation you may not want to have.",
    price: 200,
    cost: 100,
    isNew: true,
    specs: {
      Diameter: "58 mm or 32 mm",
      Finish: "Hard enamel with epoxy dome",
      "Pin type": "Safety pin with rubber clutch",
      Material: "Zinc alloy",
      Variations: "58 mm / 32 mm"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/products/no-rules-1.svg", "/art/products/no-rules-2.svg"],
    variants: [
      { label: "58 mm", sku: "SN-BDG-002-58", option1: "58 mm", isDefault: true, inventory: { quantity: 22 } },
      { label: "32 mm", sku: "SN-BDG-002-32", option1: "32 mm", priceDeltaPaisa: R(-100), cost: 50, inventory: { quantity: 9 } }
    ]
  },
  {
    name: "Alien Society",
    slug: "alien-society",
    sku: "SN-BDG-003",
    category: "badges",
    shortDescription: "A glow-in-the-dark extraterrestrial for members from elsewhere.",
    description:
      "A glow-enamel badge for anyone who has never quite felt local. A line-drawn visitor with acid-green eyes sits inside orbital rings, surrounded by bone-white stars and lettering that reads like a secret handshake. Choose the classic 58 mm badge or the 32 mm pocket version.\n\nHold it under a lamp for a minute and the acid linework keeps glowing after lights out. Safety-pin back, rubber clutch, zero earthly allegiance.",
    price: 200,
    cost: 100,
    isBestSeller: true,
    isFeatured: true,
    specs: {
      Diameter: "58 mm or 32 mm",
      Finish: "Glow-in-the-dark hard enamel",
      "Pin type": "Safety pin with rubber clutch",
      Material: "Zinc alloy",
      Variations: "58 mm / 32 mm"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/products/alien-society-1.svg", "/art/products/alien-society-2.svg"],
    variants: [
      { label: "58 mm", sku: "SN-BDG-003-58", option1: "58 mm", isDefault: true, inventory: { quantity: 19 } },
      { label: "32 mm", sku: "SN-BDG-003-32", option1: "32 mm", priceDeltaPaisa: R(-100), cost: 50, inventory: { quantity: 11 } }
    ]
  },
  {
    name: "Anti Social",
    slug: "anti-social",
    sku: "SN-BDG-004",
    category: "badges",
    shortDescription: "Crossed arrows, blackletter energy and a 'by choice' disclaimer.",
    description:
      "Bone paper tones, a violet sun disc and crossed arrows behind heavy black type. Anti Social says the quiet part out loud: it's not that you can't talk, it's that you'd rather not.\n\nA hard-enamel badge with matte black nickel rim and a smooth epoxy finish, in your choice of 58 mm or 32 mm. Wear it to the function you're already planning to leave early.",
    price: 200,
    cost: 100,
    specs: {
      Diameter: "58 mm or 32 mm",
      Finish: "Hard enamel with epoxy dome",
      "Pin type": "Safety pin with rubber clutch",
      Material: "Zinc alloy",
      Variations: "58 mm / 32 mm"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/products/anti-social-1.svg", "/art/products/anti-social-2.svg"],
    variants: [
      { label: "58 mm", sku: "SN-BDG-004-58", option1: "58 mm", isDefault: true, inventory: { quantity: 24 } },
      { label: "32 mm", sku: "SN-BDG-004-32", option1: "32 mm", priceDeltaPaisa: R(-100), cost: 50, inventory: { quantity: 14 } }
    ]
  },
  {
    name: "Space Cadet",
    slug: "space-cadet",
    sku: "SN-BDG-005",
    category: "badges",
    shortDescription: "A glow-enamel astronaut helmet orbiting somewhere past responsibility.",
    description:
      "A wide-eyed cosmonaut in a bone-white helmet, circling a violet orbit on a glow-enamel badge. Acid-green ring lines, tiny stars and a mission patch that reads ORBIT 27. Pick the 58 mm badge or the 32 mm pocket version.\n\nFor daydreamers, night owls and anyone whose body is here but whose brain is three galaxies over. Safety-pin back with rubber clutch.",
    price: 200,
    cost: 100,
    isNew: true,
    specs: {
      Diameter: "58 mm or 32 mm",
      Finish: "Glow-in-the-dark hard enamel",
      "Pin type": "Safety pin with rubber clutch",
      Material: "Zinc alloy",
      Variations: "58 mm / 32 mm"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    images: ["/art/products/space-cadet-1.svg", "/art/products/space-cadet-2.svg"],
    variants: [
      { label: "58 mm", sku: "SN-BDG-005-58", option1: "58 mm", isDefault: true, inventory: { quantity: 17 } },
      { label: "32 mm", sku: "SN-BDG-005-32", option1: "32 mm", priceDeltaPaisa: R(-100), cost: 50, inventory: { quantity: 10 } }
    ]
  },

  /* ───────────── MERCH ───────────── */
  {
    name: "StickyNepal Graphic Tee",
    slug: "stickynepal-graphic-tee",
    sku: "SN-MRC-001",
    category: "merch",
    shortDescription: "Heavyweight cotton tee with the signature Third Eye on the chest and a full back print.",
    description:
      "The uniform, minus the uniform part. Cut from 240 GSM combed cotton with a relaxed boxy shape, drop shoulders and a ribbed collar that survives the wash. The chest carries our triangle-eye emblem in violet, bone and acid green; the back gets a full-width orbital eye and the line we live by: YOUR WORLD. YOUR WALL. YOUR RULES.\n\nPrinted with water-based inks that sit in the fabric instead of on top of it, so it stays soft and ages with you. Pre-shrunk. Unisex sizing.",
    // Selling price (SP) and cost price (CP) to be announced.
    isFeatured: true,
    isBestSeller: true,
    specs: {
      Fabric: "240 GSM combed cotton",
      Fit: "Relaxed boxy fit with drop shoulders",
      Print: "Water-based screen print — front and back",
      Sizes: "S / M / L / XL / XXL",
      Colourways: "Washed Black, Bone"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    careInfo: "Machine wash cold, inside out, with like colours. Do not bleach. Tumble dry low or line dry in shade. Do not iron directly on print.",
    images: ["/art/products/stickynepal-graphic-tee-1.svg", "/art/products/stickynepal-graphic-tee-2.svg"],
    variants: [
      ...variantsForSizes("SN-MRC-001", "BLK", "Washed Black", "BLK", ["S", "M", "L", "XL", "XXL"], [8, 18, 20, 12, 6]),
      ...variantsForSizes("SN-MRC-001", "BONE", "Bone", "BONE", ["S", "M", "L", "XL", "XXL"], [4, 9, 10, 6, 3])
    ]
  },
  {
    name: "Underground Oversized Tee",
    slug: "underground-oversized-tee",
    sku: "SN-MRC-002",
    category: "merch",
    shortDescription: "260 GSM oversized tee. Underground Department eye graphic, built to drape.",
    description:
      "Dropped shoulders, longer body, wider sleeves — the kind of tee that makes a quiet outfit look like a statement. 260 GSM combed cotton gives it real weight without turning it into cardboard.\n\nThe front reads UNDERGROUND DEPARTMENT above a violet burst-eye; the back goes bigger with a full-width STICKYNEPAL print and orbital emblem. Garment-washed for a lived-in finish from day one.",
    isNew: true,
    isFeatured: true,
    specs: {
      Fabric: "260 GSM combed cotton, garment washed",
      Fit: "Oversized fit — size down for a regular fit",
      Print: "Water-based screen print — front and back",
      Sizes: "S / M / L / XL / XXL",
      Colourways: "Washed Black"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    careInfo: "Machine wash cold, inside out. Wash dark colours separately. Line dry in shade. Warm iron on reverse, avoiding the print.",
    images: ["/art/products/underground-oversized-tee-1.svg", "/art/products/underground-oversized-tee-2.svg"],
    variants: variantsForSizes("SN-MRC-002", "BLK", "Washed Black", "BLK", ["S", "M", "L", "XL", "XXL"], [6, 14, 16, 10, 5])
  },
  {
    name: "Experimental Art Hoodie",
    slug: "experimental-art-hoodie",
    sku: "SN-MRC-003",
    category: "merch",
    shortDescription: "420 GSM heavyweight fleece. Double-sided art, ribbed everything, no compromises.",
    description:
      "A proper heavyweight hoodie for Kathmandu winters and overly air-conditioned rooms. 420 GSM brushed-back fleece, a double-layer hood, ribbed cuffs and hem, and a deep kangaroo pocket.\n\nFront: EXPERIMENTAL ART DEPT. typography over our triangle-eye emblem, with STICK IT and LIVE IT running down each sleeve. Back: a wide STICKYNEPAL print and a violet burst-eye. The bone colourway swaps the palette to black and violet on natural fleece.",
    isFeatured: true,
    isBestSeller: true,
    specs: {
      Fabric: "420 GSM cotton-rich brushed fleece",
      Fit: "Relaxed unisex fit",
      Details: "Double-layer hood, kangaroo pocket, ribbed cuffs and hem",
      Print: "Screen print — front, back and both sleeves",
      Sizes: "M / L / XL / XXL",
      Colourways: "Washed Black, Bone"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    careInfo: "Machine wash cold, inside out, with like colours. Do not bleach. Tumble dry low. Do not iron on print.",
    images: ["/art/products/experimental-art-hoodie-1.svg", "/art/products/experimental-art-hoodie-2.svg"],
    variants: [
      ...variantsForSizes("SN-MRC-003", "BLK", "Washed Black", "BLK", ["M", "L", "XL", "XXL"], [6, 10, 9, 5]),
      ...variantsForSizes("SN-MRC-003", "BONE", "Bone", "BONE", ["M", "L", "XL", "XXL"], [4, 7, 6, 3])
    ]
  },
  {
    name: "StickyNepal Tote Bag",
    slug: "stickynepal-tote-bag",
    sku: "SN-MRC-004",
    category: "merch",
    shortDescription: "12 oz natural canvas tote with a big violet eye and room for all your stuff.",
    description:
      "A no-nonsense everyday carry-all in 12 oz natural cotton canvas. Big enough for a 15-inch laptop, a sketchbook, a water bottle and the book you keep meaning to finish. Reinforced handles, bar-tacked stress points and an interior slip pocket for keys and cards.\n\nScreen-printed on both sides with our triangle-eye emblem and CARRY YOUR OWN KIND OF CHAOS. The canvas starts crisp and softens into your routine with every trip.",
    isNew: true,
    specs: {
      Material: "12 oz natural cotton canvas",
      Dimensions: "38 × 42 cm body, 10 cm gusset, 65 cm handles",
      Details: "Interior slip pocket, reinforced handles",
      Print: "Screen print on both sides",
      Colourway: "Natural Canvas"
    },
    shippingInfo: SHIPPING_PHYSICAL,
    careInfo: "Spot clean with cold water and mild soap. Air dry. Do not machine wash or bleach.",
    images: ["/art/products/stickynepal-tote-bag-1.svg", "/art/products/stickynepal-tote-bag-2.svg"],
    variants: [
      {
        label: "Natural Canvas",
        sku: "SN-MRC-004-NAT",
        option1: "Natural Canvas",
        isDefault: true,
        inventory: { quantity: 26, lowStockThreshold: 5 }
      }
    ]
  },
  {
    name: "Third Eye Laptop Wrap",
    slug: "third-eye-laptop-wrap",
    sku: "SN-MRC-005",
    category: "merch",
    shortDescription: "Full-lid removable vinyl wrap. Signature eye, orbital rings, zero bulk.",
    description:
      "Give your laptop a whole new shell without stickers, cases or bulk. This full-lid wrap carries our signature triangle-eye emblem, orbital rings and SEE WHAT THEY CAN'T. lettering on a deep amethyst field.\n\nThe waterproof, heat-resistant matte vinyl goes on dry with an air-release adhesive — peel, align, smooth, done. It shrugs off spills, rain, sun and weather swings without cracking or lifting, leaves no sticky residue when you want a change, and hides the scuffs and sticker ghosts underneath.",
    isFeatured: true,
    isNew: true,
    specs: {
      Compatibility: "13\" / 14\" / 15–16\" laptops — trim lines printed on the backing",
      Material: "Removable PVC-free vinyl with air-release adhesive",
      Finish: "Matte anti-glare laminate",
      Waterproof: "Yes — sealed vinyl; spills, rain and damp cloths wipe off",
      "Heat-resistant": "Yes — stable through hot laptop lids and summer heat",
      Weatherproof: "Yes — cold, humidity and weather swings won't crack or lift it",
      Coverage: "Full lid",
      "In the box": "Wrap sheet, prep wipe, smoothing card"
    },
    shippingInfo: SHIPPING_WRAP,
    careInfo: "Wipe with a soft damp cloth. Avoid harsh solvents and sharp objects on the lid.",
    images: ["/art/products/third-eye-laptop-wrap-1.svg", "/art/products/third-eye-laptop-wrap-2.svg"],
    variants: [
      { label: "13 inch", sku: "SN-MRC-005-13", option1: "13 inch", isDefault: true, inventory: { quantity: 14, lowStockThreshold: 4 } },
      { label: "14 inch", sku: "SN-MRC-005-14", option1: "14 inch", inventory: { quantity: 18, lowStockThreshold: 4 } },
      { label: "15–16 inch", sku: "SN-MRC-005-16", option1: "15–16 inch", inventory: { quantity: 10, lowStockThreshold: 4 } }
    ]
  },
  {
    name: "Glitch Arcade Laptop Wrap",
    slug: "glitch-arcade-laptop-wrap",
    sku: "SN-MRC-006",
    category: "merch",
    shortDescription: "A sliced acid-green eye, violet slabs and pixel debris for your lid.",
    description:
      "Loud, sharp and slightly broken on purpose. Glitch Arcade wraps your laptop lid in a sliced acid-green eye, tilted GLITCH / ARCADE banners, violet slabs and scattered pixels on a bruised dark ground.\n\nSame fuss-free install as our other wraps: air-release adhesive, waterproof and heat-resistant matte anti-glare finish, removable when you're bored. Rain, spills, sun and weather swings won't crack, peel or fade it. Fits 13 to 16-inch lids with trim guides on the backing sheet.",
    isNew: true,
    specs: {
      Compatibility: "13\" / 14\" / 15–16\" laptops — trim lines printed on the backing",
      Material: "Removable PVC-free vinyl with air-release adhesive",
      Finish: "Matte anti-glare laminate",
      Waterproof: "Yes — sealed vinyl; spills, rain and damp cloths wipe off",
      "Heat-resistant": "Yes — stable through hot laptop lids and summer heat",
      Weatherproof: "Yes — cold, humidity and weather swings won't crack or lift it",
      Coverage: "Full lid",
      "In the box": "Wrap sheet, prep wipe, smoothing card"
    },
    shippingInfo: SHIPPING_WRAP,
    careInfo: "Wipe with a soft damp cloth. Avoid harsh solvents and sharp objects on the lid.",
    images: ["/art/products/glitch-arcade-laptop-wrap-1.svg", "/art/products/glitch-arcade-laptop-wrap-2.svg"],
    variants: [
      { label: "13 inch", sku: "SN-MRC-006-13", option1: "13 inch", isDefault: true, inventory: { quantity: 12, lowStockThreshold: 4 } },
      { label: "14 inch", sku: "SN-MRC-006-14", option1: "14 inch", inventory: { quantity: 15, lowStockThreshold: 4 } },
      { label: "15–16 inch", sku: "SN-MRC-006-16", option1: "15–16 inch", inventory: { quantity: 9, lowStockThreshold: 4 } }
    ]
  },

  /* ───────────── POSTERS ───────────── */
  {
    name: "Total Chaos Poster",
    slug: "total-chaos-poster",
    sku: "SN-PST-001",
    category: "posters",
    shortDescription: "A punk-zine broadside for your wall. Bone paper, black ink, zero calm.",
    description:
      "Our loudest print, scaled up for the wall. TOTAL smashes across the top; CHAOS lands inside a black band with an acid outline. A violet halftone sun-eye, a lightning bolt, a block of checkerboard and enough distressed type to make a neat room feel nervous.\n\nPrinted on 300 GSM uncoated art paper with a matte offset finish that drinks light and feels like a proper poster should. Ships rolled in a rigid kraft tube.",
    // Posters: 12 × 18 in, SP Rs. 200 per piece. CP is Rs. 100 per 2 pieces (= Rs. 50 per piece).
    price: 200,
    cost: 50,
    isBestSeller: true,
    isFeatured: true,
    specs: {
      Dimensions: "12 × 18 in (30.5 × 45.7 cm)",
      Paper: "300 GSM uncoated art paper",
      "Print finish": "Matte offset",
      Packaging: "Rolled in a rigid kraft tube",
      Variations: "12 × 18 in"
    },
    shippingInfo: SHIPPING_POSTER,
    images: ["/art/products/total-chaos-poster-1.svg", "/art/products/total-chaos-poster-2.svg"],
    variants: [
      { label: "12 × 18 in", sku: "SN-PST-001-12X18", option1: "12 × 18 in", isDefault: true, inventory: { quantity: 36 } }
    ]
  },
  {
    name: "The Third Eye",
    slug: "the-third-eye",
    sku: "SN-PST-002",
    category: "posters",
    shortDescription: "A violet psychedelic engraving for the wall. See what they can't.",
    description:
      "The emblem that started it all, expanded into a full celestial system. An all-seeing eye inside a lilac triangle, wrapped in concentric orbits, night flowers and small burning stars on a deep-violet field. Printed with rich pigment on museum-grade matte paper so the fine linework stays crisp at arm's length.\n\nA quiet, hypnotic centrepiece for a bedroom, studio or reading corner. Made to be framed, but honestly it looks good taped raw to the wall too.",
    price: 200,
    cost: 50,
    isNew: true,
    isFeatured: true,
    specs: {
      Dimensions: "12 × 18 in (30.5 × 45.7 cm)",
      Paper: "300 GSM archival matte paper",
      "Print finish": "Museum-grade pigment print, matte",
      Packaging: "Rolled in a rigid kraft tube",
      Variations: "12 × 18 in"
    },
    shippingInfo: SHIPPING_POSTER,
    images: ["/art/products/the-third-eye-1.svg", "/art/products/the-third-eye-2.svg"],
    variants: [
      { label: "12 × 18 in", sku: "SN-PST-002-12X18", option1: "12 × 18 in", isDefault: true, inventory: { quantity: 27 } }
    ]
  },
  {
    name: "Lost Civilization",
    slug: "lost-civilization",
    sku: "SN-PST-003",
    category: "posters",
    shortDescription: "Engraved ruins, violet skies and a warning from the sand. Field Notes Vol. III.",
    description:
      "A fictitious archaeological broadside from a place that never made it onto the map. A stepped temple rises under a violet-to-gold sky, flanked by columns and an engraved sun-eye, with hand-drawn mountains and stratified sand in the foreground. It reads like a page torn from an explorer's field journal and blown up for a wall.\n\nWarm natural paper stock, matte finish, generous margins for framing.",
    price: 200,
    cost: 50,
    specs: {
      Dimensions: "12 × 18 in (30.5 × 45.7 cm)",
      Paper: "300 GSM natural uncoated paper",
      "Print finish": "Matte offset",
      Packaging: "Rolled in a rigid kraft tube",
      Variations: "12 × 18 in"
    },
    shippingInfo: SHIPPING_POSTER,
    images: ["/art/products/lost-civilization-1.svg", "/art/products/lost-civilization-2.svg"],
    variants: [
      { label: "12 × 18 in", sku: "SN-PST-003-12X18", option1: "12 × 18 in", isDefault: true, inventory: { quantity: 24 } }
    ]
  },
  {
    name: "After Dark",
    slug: "after-dark",
    sku: "SN-PST-004",
    category: "posters",
    shortDescription: "A black-core rave poster for Kathmandu after hours. Eclipse, skyline, violet noise.",
    description:
      "For the hours when the city goes quiet and your brain gets loud. A huge violet eclipse burns over a minimal skyline while outlined type spells out AFTER DARK. Acid arcs, tiny lit windows and a phosphor-violet gradient give this one a different energy from the rest of the wall — sleeker, stranger, wide awake.\n\nPrinted on 300 GSM black-core matte stock so the darks stay deep and the purples stay electric.",
    price: 200,
    cost: 50,
    isNew: true,
    specs: {
      Dimensions: "12 × 18 in (30.5 × 45.7 cm)",
      Paper: "300 GSM black-core matte stock",
      "Print finish": "Matte offset",
      Packaging: "Rolled in a rigid kraft tube",
      Variations: "12 × 18 in"
    },
    shippingInfo: SHIPPING_POSTER,
    images: ["/art/products/after-dark-1.svg", "/art/products/after-dark-2.svg"],
    variants: [
      { label: "12 × 18 in", sku: "SN-PST-004-12X18", option1: "12 × 18 in", isDefault: true, inventory: { quantity: 30 } }
    ]
  },

  /* ───────────── BAND POSTERS (unofficial fan-made tribute series) ───────────── */
  {
    name: "Pink Floyd — Dark Collage",
    slug: "pink-floyd-dark-collage",
    sku: "SN-BND-001",
    category: "band-posters",
    shortDescription: "Cassettes, vinyl, burning men and a wall of echoes. A dense psychedelic-collage tribute print.",
    description:
      "A maximalist fan-made collage built from the visual language of psychedelic rock: spinning vinyl, cassette tapes, a handshake in flames and an endless stack of album spines. Deep blacks, warm cream paper tones and pops of prism colour — a whole record collection compressed into one vertical print.\n\nAn unofficial tribute poster, printed to order on heavyweight matte stock and rolled in a rigid kraft tube. Not affiliated with or endorsed by the band.",
    isNew: true,
    specs: {
      Dimensions: "A3 (29.7 × 42 cm) or A2 (42 × 59.4 cm)",
      Paper: "300 GSM uncoated art paper",
      "Print finish": "Matte offset",
      Packaging: "Rolled in a rigid kraft tube",
      Variations: "A3 / A2",
      Note: "Unofficial fan-made tribute poster — not affiliated with or endorsed by the band."
    },
    shippingInfo: SHIPPING_POSTER,
    images: ["/art/band-posters/pink-floyd-dark-collage.jpg"],
    variants: [
      { label: "A3", sku: "SN-BND-001-A3", option1: "A3", isDefault: true, inventory: { quantity: 20 } },
      { label: "A2", sku: "SN-BND-001-A2", option1: "A2", inventory: { quantity: 10 } }
    ]
  },
  {
    name: "Pink Floyd — The Band Is Just Fantastic",
    slug: "pink-floyd-fantastic",
    sku: "SN-BND-002",
    category: "band-posters",
    shortDescription: "Oversized pink type, four portraits and one very confident headline. Magazine-cover energy.",
    description:
      "A bright, editorial take on a classic band line-up poster: enormous pink display type stacked over a pale grey ground, with the four members rising from the bottom edge. It reads like a 90s alternative magazine cover that someone pinned to a bedroom wall and never took down.\n\nAn unofficial fan-made tribute poster, printed to order on heavyweight matte paper and shipped rolled in a rigid tube. Not affiliated with or endorsed by the band.",
    isNew: true,
    specs: {
      Dimensions: "A3 (29.7 × 42 cm) or A2 (42 × 59.4 cm)",
      Paper: "300 GSM matte art paper",
      "Print finish": "Matte offset",
      Packaging: "Rolled in a rigid kraft tube",
      Variations: "A3 / A2",
      Note: "Unofficial fan-made tribute poster — not affiliated with or endorsed by the band."
    },
    shippingInfo: SHIPPING_POSTER,
    images: ["/art/band-posters/pink-floyd-fantastic.jpg"],
    variants: [
      { label: "A3", sku: "SN-BND-002-A3", option1: "A3", isDefault: true, inventory: { quantity: 18 } },
      { label: "A2", sku: "SN-BND-002-A2", option1: "A2", inventory: { quantity: 8 } }
    ]
  },
  {
    name: "Pink Floyd — Zine Wall (B&W)",
    slug: "pink-floyd-zine-wall",
    sku: "SN-BND-003",
    category: "band-posters",
    shortDescription: "A black-and-white photocopy wall of live shots, hand-lettering and prism geometry.",
    description:
      "A pure black-and-white zine collage: grainy live photography, hand-drawn lettering, a brick-wall stencil and a prism-and-triangle emblem rendered in photocopy contrast. It looks like it was lifted straight from a 1970s fanzine and blown up for a wall that likes its rock history loud and monochrome.\n\nAn unofficial fan-made tribute poster, printed to order on heavyweight matte stock and rolled in a rigid kraft tube. Not affiliated with or endorsed by the band.",
    isNew: true,
    specs: {
      Dimensions: "A3 (29.7 × 42 cm) or A2 (42 × 59.4 cm)",
      Paper: "300 GSM uncoated art paper",
      "Print finish": "Matte offset",
      Packaging: "Rolled in a rigid kraft tube",
      Variations: "A3 / A2",
      Note: "Unofficial fan-made tribute poster — not affiliated with or endorsed by the band."
    },
    shippingInfo: SHIPPING_POSTER,
    images: ["/art/band-posters/pink-floyd-zine-bw.jpg"],
    variants: [
      { label: "A3", sku: "SN-BND-003-A3", option1: "A3", isDefault: true, inventory: { quantity: 22 } },
      { label: "A2", sku: "SN-BND-003-A2", option1: "A2", inventory: { quantity: 10 } }
    ]
  },
  {
    name: "Pink Floyd — Psychedelic Tribute",
    slug: "pink-floyd-psychedelic",
    sku: "SN-BND-004",
    category: "band-posters",
    shortDescription: "A saturated cut-and-paste explosion of portraits, prism motifs and pink bubble type.",
    description:
      "The loudest print in the band series: dozens of cut-out portraits, acid-bright overlays, hand-drawn stars, prism gradients and a giant bubble-letter centrepiece spelling the band name. It's a chaotic, joyful collision of 60s psychedelia and 90s cut-and-paste zine culture.\n\nAn unofficial fan-made tribute poster, printed to order on heavyweight matte paper and rolled in a rigid kraft tube. Not affiliated with or endorsed by the band.",
    isFeatured: true,
    isNew: true,
    specs: {
      Dimensions: "A3 (29.7 × 42 cm) or A2 (42 × 59.4 cm)",
      Paper: "300 GSM matte art paper",
      "Print finish": "Matte offset",
      Packaging: "Rolled in a rigid kraft tube",
      Variations: "A3 / A2",
      Note: "Unofficial fan-made tribute poster — not affiliated with or endorsed by the band."
    },
    shippingInfo: SHIPPING_POSTER,
    images: ["/art/band-posters/pink-floyd-psychedelic.jpg"],
    variants: [
      { label: "A3", sku: "SN-BND-004-A3", option1: "A3", isDefault: true, inventory: { quantity: 16 } },
      { label: "A2", sku: "SN-BND-004-A2", option1: "A2", inventory: { quantity: 8 } }
    ]
  },
  {
    name: "Pink Floyd — London Street",
    slug: "pink-floyd-street",
    sku: "SN-BND-005",
    category: "band-posters",
    shortDescription: "Four figures outside a London hotel, washed in warm film tones and a bold serif title.",
    description:
      "A quieter, timeless poster: four figures standing outside a London hotel in fur, velvet and wide lapels, shot on warm faded film stock with a single oversized serif title across the top. Less collage, more classic album-sleeve restraint — the kind of print that fits a living room as easily as a teenager's wall.\n\nAn unofficial fan-made tribute poster, printed to order on heavyweight matte stock and rolled in a rigid kraft tube. Not affiliated with or endorsed by the band.",
    isNew: true,
    specs: {
      Dimensions: "A3 (29.7 × 42 cm) or A2 (42 × 59.4 cm)",
      Paper: "300 GSM uncoated art paper",
      "Print finish": "Matte offset",
      Packaging: "Rolled in a rigid kraft tube",
      Variations: "A3 / A2",
      Note: "Unofficial fan-made tribute poster — not affiliated with or endorsed by the band."
    },
    shippingInfo: SHIPPING_POSTER,
    images: ["/art/band-posters/pink-floyd-street.jpg"],
    variants: [
      { label: "A3", sku: "SN-BND-005-A3", option1: "A3", isDefault: true, inventory: { quantity: 24 } },
      { label: "A2", sku: "SN-BND-005-A2", option1: "A2", inventory: { quantity: 12 } }
    ]
  },
  /* ───────────── WALLPAPERS — large-format café murals (physical, rolled & shipped) ───────────── */
  {
    name: "Purple Dimension Wall Mural",
    slug: "purple-dimension-wallpaper",
    sku: "SN-WP-001",
    category: "wallpapers",
    shortDescription: "A ringed violet orb over an alien horizon. Large-format peel & stick mural for cafés, studios and bedrooms.",
    description:
      "A deep-space orb caught mid-rotation, wrapped in thin orbital rings and a violet halo, hovering above a quiet horizon. Printed large for the wall above a booth, behind a turntable or across a bedroom you actually want to hang out in.\n\nThis is a physical, peel-and-stick wall mural — not a screen download. Choose a single 2 × 4 ft panel for a tight feature wall, or the two-panel set for a 4 × 4 ft statement. Heavyweight matte vinyl with a waterproof, heat-resistant, wipe-clean laminate — humidity and sun won't lift or fade it. Goes up on smooth painted walls, glass, metal or laminate and comes off clean when you move out.",
    isFeatured: true,
    isNew: true,
    specs: {
      Sizes: "Single panel 2 × 4 ft (60 × 120 cm) or two-panel set 4 × 4 ft (120 × 120 cm)",
      Material: "Heavyweight peel & stick vinyl with matte laminate",
      Finish: "Matte, wipe-clean, low-glare",
      Waterproof: "Yes — sealed wipe-clean laminate, fine in humid rooms",
      "Heat-resistant": "Yes — heavy vinyl stays flat in sun and warm rooms",
      Weatherproof: "Yes — humidity, cold and monsoon season won't lift or fade the print",
      Installation: "Peel, align and smooth — removable and rental-friendly",
      Surfaces: "Smooth painted walls, glass, metal, laminate",
      Packaging: "Rolled in a rigid protective tube"
    },
    shippingInfo: SHIPPING_MURAL,
    careInfo: "Wipe gently with a damp cloth. Do not scrub with abrasive pads or solvents. Apply to clean, dry, smooth surfaces; freshly painted walls should cure for 2–3 weeks first.",
    images: ["/art/wallpapers/purple-dimension-scene.png", "/art/wallpapers/purple-dimension-panels.png"],
    variants: [
      { label: "Single Panel — 2 × 4 ft", sku: "SN-WP-001-1P", option1: "Single Panel — 2 × 4 ft", isDefault: true, inventory: { quantity: 18, lowStockThreshold: 4 } },
      { label: "Two-Panel Set — 4 × 4 ft", sku: "SN-WP-001-2P", option1: "Two-Panel Set — 4 × 4 ft", inventory: { quantity: 9, lowStockThreshold: 3 } }
    ]
  },
  {
    name: "Glitch Arcade Wall Mural",
    slug: "glitch-arcade-wallpaper",
    sku: "SN-WP-002",
    category: "wallpapers",
    shortDescription: "A sliced acid-green eye, violet slabs and pixel debris. For walls that refuse to be quiet.",
    description:
      "A giant acid-green eye sliced into horizontal glitch bands, tilted GLITCH and ARCADE banners, violet paint slabs, checkerboard blocks and pixel debris. It's loud, sharp and makes a plain wall look like it's having a systems failure — in the best way.\n\nA physical peel-and-stick wall mural built for gaming corners, cafés, studios and poster walls that have outgrown posters. Single 2 × 4 ft panel or a two-panel 4 × 4 ft set, printed on heavyweight matte vinyl with a waterproof, heat-resistant, wipe-clean laminate. Sun, humidity and monsoon season won't lift or fade it. Peels off cleanly when the lease ends.",
    isNew: true,
    specs: {
      Sizes: "Single panel 2 × 4 ft (60 × 120 cm) or two-panel set 4 × 4 ft (120 × 120 cm)",
      Material: "Heavyweight peel & stick vinyl with matte laminate",
      Finish: "Matte, wipe-clean, low-glare",
      Waterproof: "Yes — sealed wipe-clean laminate, fine in humid rooms",
      "Heat-resistant": "Yes — heavy vinyl stays flat in sun and warm rooms",
      Weatherproof: "Yes — humidity, cold and monsoon season won't lift or fade the print",
      Installation: "Peel, align and smooth — removable and rental-friendly",
      Surfaces: "Smooth painted walls, glass, metal, laminate",
      Packaging: "Rolled in a rigid protective tube"
    },
    shippingInfo: SHIPPING_MURAL,
    careInfo: "Wipe gently with a damp cloth. Do not scrub with abrasive pads or solvents. Apply to clean, dry, smooth surfaces; freshly painted walls should cure for 2–3 weeks first.",
    images: ["/art/wallpapers/glitch-arcade-scene.png", "/art/wallpapers/glitch-arcade-panels.png"],
    variants: [
      { label: "Single Panel — 2 × 4 ft", sku: "SN-WP-002-1P", option1: "Single Panel — 2 × 4 ft", isDefault: true, inventory: { quantity: 16, lowStockThreshold: 4 } },
      { label: "Two-Panel Set — 4 × 4 ft", sku: "SN-WP-002-2P", option1: "Two-Panel Set — 4 × 4 ft", inventory: { quantity: 8, lowStockThreshold: 3 } }
    ]
  },
  {
    name: "Third Eye Temple Wall Mural",
    slug: "third-eye-temple-wallpaper",
    sku: "SN-WP-003",
    category: "wallpapers",
    shortDescription: "The full psychedelic emblem — orbit rings, night flowers and a glowing eye — as a floor-to-ceiling feature.",
    description:
      "Our signature emblem as a proper centrepiece. A luminous lilac eye inside a triangle floats at the centre of orbital rings, blooming night flowers and burning stars on a deep amethyst field. Put it behind a café counter, a reading chair or the head of your bed and the whole room changes.\n\nA physical peel-and-stick wall mural, printed to order on heavyweight matte vinyl and rolled in a rigid tube. Choose one 2 × 4 ft panel or the two-panel 4 × 4 ft set. The waterproof, heat-resistant, low-glare laminate wipes clean, sun and damp won't touch the print, and the air-release adhesive means you can reposition panels while you line them up.",
    isFeatured: true,
    isNew: true,
    specs: {
      Sizes: "Single panel 2 × 4 ft (60 × 120 cm) or two-panel set 4 × 4 ft (120 × 120 cm)",
      Material: "Heavyweight peel & stick vinyl with matte laminate",
      Finish: "Matte, wipe-clean, low-glare",
      Waterproof: "Yes — sealed wipe-clean laminate, fine in humid rooms",
      "Heat-resistant": "Yes — heavy vinyl stays flat in sun and warm rooms",
      Weatherproof: "Yes — humidity, cold and monsoon season won't lift or fade the print",
      Installation: "Peel, align and smooth — removable and rental-friendly",
      Surfaces: "Smooth painted walls, glass, metal, laminate",
      Packaging: "Rolled in a rigid protective tube"
    },
    shippingInfo: SHIPPING_MURAL,
    careInfo: "Wipe gently with a damp cloth. Do not scrub with abrasive pads or solvents. Apply to clean, dry, smooth surfaces; freshly painted walls should cure for 2–3 weeks first.",
    images: ["/art/wallpapers/third-eye-temple-scene.png", "/art/wallpapers/third-eye-temple-panels.png"],
    variants: [
      { label: "Single Panel — 2 × 4 ft", sku: "SN-WP-003-1P", option1: "Single Panel — 2 × 4 ft", isDefault: true, inventory: { quantity: 14, lowStockThreshold: 4 } },
      { label: "Two-Panel Set — 4 × 4 ft", sku: "SN-WP-003-2P", option1: "Two-Panel Set — 4 × 4 ft", inventory: { quantity: 7, lowStockThreshold: 3 } }
    ]
  },
  {
    name: "Midnight Geometry Wall Mural",
    slug: "midnight-geometry-wallpaper",
    sku: "SN-WP-004",
    category: "wallpapers",
    shortDescription: "Architectural arcs, eclipse circles and acid accents on deep midnight ink. The quiet centrepiece.",
    description:
      "Less noise, more precision. Midnight Geometry layers giant circles, slanted grids and half-lit moons in midnight blues, lilac hairlines and one bright acid disc. The calmest mural in the collection — architectural, moody and easy to live with behind a desk, a dining table or a coffee bar.\n\nA physical peel-and-stick wall mural on heavyweight matte vinyl with a waterproof, heat-resistant, wipe-clean laminate. Humidity, sun and weather swings won't lift or fade it. Pick a single 2 × 4 ft panel for a narrow wall or the two-panel 4 × 4 ft set for a full feature. Ships rolled in a rigid protective tube.",
    isBestSeller: true,
    specs: {
      Sizes: "Single panel 2 × 4 ft (60 × 120 cm) or two-panel set 4 × 4 ft (120 × 120 cm)",
      Material: "Heavyweight peel & stick vinyl with matte laminate",
      Finish: "Matte, wipe-clean, low-glare",
      Waterproof: "Yes — sealed wipe-clean laminate, fine in humid rooms",
      "Heat-resistant": "Yes — heavy vinyl stays flat in sun and warm rooms",
      Weatherproof: "Yes — humidity, cold and monsoon season won't lift or fade the print",
      Installation: "Peel, align and smooth — removable and rental-friendly",
      Surfaces: "Smooth painted walls, glass, metal, laminate",
      Packaging: "Rolled in a rigid protective tube"
    },
    shippingInfo: SHIPPING_MURAL,
    careInfo: "Wipe gently with a damp cloth. Do not scrub with abrasive pads or solvents. Apply to clean, dry, smooth surfaces; freshly painted walls should cure for 2–3 weeks first.",
    images: ["/art/wallpapers/midnight-geometry-scene.png", "/art/wallpapers/midnight-geometry-panels.png"],
    variants: [
      { label: "Single Panel — 2 × 4 ft", sku: "SN-WP-004-1P", option1: "Single Panel — 2 × 4 ft", isDefault: true, inventory: { quantity: 20, lowStockThreshold: 4 } },
      { label: "Two-Panel Set — 4 × 4 ft", sku: "SN-WP-004-2P", option1: "Two-Panel Set — 4 × 4 ft", inventory: { quantity: 10, lowStockThreshold: 3 } }
    ]
  }

];

const categories = [
  { name: "Band Stickers", slug: "band-stickers", kicker: "01 / THE FLAGSHIP LINE", description: "Unofficial fan-made tribute stickers for the music-obsessed. Waterproof, heat-resistant, weatherproof die-cut vinyl — matte or holographic. Prices to be announced (TBA).", accent: "acid", sortOrder: 1 },
  { name: "Stickers", slug: "stickers", kicker: "02 / DIE-CUT & DANGEROUS", description: "Single die-cut vinyl stickers Rs. 70 per piece — waterproof, heat-resistant, weatherproof. 12-piece sticker sheets and custom stickers available too.", accent: "violet", sortOrder: 2 },
  { name: "Badges", slug: "badges", kicker: "03 / PIN HARD", description: "Hard-enamel pin badges in two sizes: 58 mm (Rs. 200) and 32 mm (Rs. 100). Wear your allegiance.", accent: "acid", sortOrder: 3 },
  { name: "Merch", slug: "merch", kicker: "04 / WEARABLE ART", description: "Heavyweight tees, hoodies, carry-all canvas and laptop wraps built for the long haul. Prices to be announced (TBA).", accent: "bone", sortOrder: 4 },
  { name: "Posters", slug: "posters", kicker: "05 / WALL POWER", description: "Archival 12 × 18 in prints for blank walls and louder rooms — Rs. 200 per piece.", accent: "violet", sortOrder: 5 },
  { name: "Band Posters", slug: "band-posters", kicker: "06 / THE BOOTLEG WALL", description: "Unofficial, fan-made tribute posters for walls that worship sound. Printed to order. Prices to be announced (TBA).", accent: "violet", sortOrder: 6 },
  { name: "Wallpapers", slug: "wallpapers", kicker: "07 / FULL-WALL ART", description: "Large-format peel & stick wall murals for cafés, studios and bedrooms. Waterproof, wipe-clean, heat-resistant — printed to order and shipped rolled across Nepal. Prices to be announced (TBA).", accent: "acid", sortOrder: 7 }
];

const DEMO_ADMIN_PASSWORD = "StickyAdmin#2026";

/**
 * Create or update the admin account from env vars.
 * In strict/production mode (deploy) a weak or default password is refused so a
 * public deployment can never end up with the demo credentials.
 */
async function ensureAdmin() {
  const strict = process.env.SEED_STRICT === "1" || process.env.NODE_ENV === "production";
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@stickynepal.com").trim().toLowerCase();
  const adminName = process.env.ADMIN_NAME || "Sticky Admin";
  const rawPassword = process.env.ADMIN_PASSWORD || "";
  const weak = rawPassword.length < 12 || rawPassword === DEMO_ADMIN_PASSWORD;

  if (strict && weak) {
    throw new Error(
      "ADMIN_PASSWORD must be set to your own strong password (at least 12 characters, not the demo default) before deploying. Set ADMIN_PASSWORD in your host's environment variables and redeploy."
    );
  }

  const adminPassword = rawPassword || DEMO_ADMIN_PASSWORD; // local dev convenience only
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: adminName, role: "ADMIN", passwordHash },
    create: { name: adminName, email: adminEmail, role: "ADMIN", passwordHash }
  });
  return { adminEmail, adminPassword, strict };
}

async function main() {
  console.log("Seeding StickyNepal…");

  // `deploy` mode (Render build): never wipe an existing database — only seed an empty one.
  if (process.env.SEED_IF_EMPTY === "1") {
    const existingProducts = await prisma.product.count();
    if (existingProducts > 0) {
      const { adminEmail } = await ensureAdmin();
      console.log(
        `Database already initialised (${existingProducts} products). Catalogue seed skipped; admin account synced from env (${adminEmail}).`
      );
      return;
    }
  }

  // Clean demo catalogue (orders reference products, so clear in dependency order)
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.address.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();

  const { adminEmail, adminPassword, strict } = await ensureAdmin();

  const categoryMap = new Map<string, string>();
  for (const c of categories) {
    const created = await prisma.category.create({ data: c });
    categoryMap.set(c.slug, created.id);
  }

  const start = Date.UTC(2026, 11, 1, 9, 0, 0);
  let i = 0;
  for (const p of products) {
    const categoryId = categoryMap.get(p.category);
    if (!categoryId) throw new Error(`Unknown category ${p.category}`);

    const created = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        categoryId,
        shortDescription: p.shortDescription,
        description: p.description,
        pricePaisa: p.price != null ? R(p.price) : null,
        costPaisa: p.cost != null ? R(p.cost) : null,
        compareAtPricePaisa: p.price != null && p.compareAtPrice ? R(p.compareAtPrice) : null,
        status: p.status || "ACTIVE",
        isFeatured: !!p.isFeatured,
        isBestSeller: !!p.isBestSeller,
        isNew: !!p.isNew,
        specs: JSON.stringify(p.specs),
        shippingInfo: p.shippingInfo,
        careInfo: p.careInfo,
        createdAt: new Date(start + i * 36 * 60 * 60 * 1000),
        updatedAt: new Date(start + i * 36 * 60 * 60 * 1000),
        images: {
          create: p.images.map((url, idx) => ({
            url,
            alt: `${p.name} — view ${idx + 1}`,
            sortOrder: idx
          }))
        },
        variants: {
          create: p.variants.map((v) => ({
            label: v.label,
            sku: v.sku,
            option1: v.option1,
            option2: v.option2,
            priceDeltaPaisa: v.priceDeltaPaisa ?? 0,
            costPaisa: v.cost != null ? R(v.cost) : null,
            isDefault: !!v.isDefault,
            inventory: v.inventory
              ? { create: { quantity: v.inventory.quantity, lowStockThreshold: v.inventory.lowStockThreshold ?? 5 } }
              : undefined
          }))
        }
      }
    });
    console.log(`  + ${created.sku} ${created.name}`);
    i++;
  }

  // Demo subscriber kept empty of fake customers. Only the admin user exists.
  console.log("\nSeed complete.");
  // Never print the password to deploy logs — it comes from the ADMIN_PASSWORD env var there.
  console.log(strict ? `  Admin login: ${adminEmail} (password from ADMIN_PASSWORD)` : `  Admin login: ${adminEmail} / ${adminPassword}`);
  console.log(`  ${categories.length} categories, ${products.length} products`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
