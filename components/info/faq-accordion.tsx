"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { clsx } from "clsx";

const FAQS: { q: string; a: string; group: string; id?: string }[] = [
  {
    group: "Orders & delivery",
    q: "Where does StickyNepal ship?",
    a: "We ship physical orders across all seven provinces of Nepal from Kathmandu. Delivery usually takes 1–3 working days inside the Kathmandu Valley and 3–7 working days outside the valley, after a 2–4 working day dispatch window.\n\nWe don't currently offer international shipping through this store. For international requests, email hello@stickynepal.com and we'll see what's possible."
  },
  {
    group: "Orders & delivery",
    q: "How much does shipping cost?",
    a: "Shipping starts at Rs. 80 inside Bagmati Province and goes up to Rs. 180 for Karnali and Sudurpashchim. Physical orders over Rs. 2,500 ship free. The exact fee is calculated from your province at checkout — see the Shipping Information page for the full table."
  },
  {
    group: "Orders & delivery",
    q: "Can I pay with Cash on Delivery?",
    a: "Yes — Cash on Delivery is available across Nepal when enabled in our store settings. You pay the courier in cash when your order arrives. Every product we sell is physical, so there are no digital-only exceptions at checkout."
  },
  {
    group: "Orders & delivery",
    q: "How do I track or change my order?",
    a: "Your order confirmation page is your live status tracker — bookmark the private link and refresh it any time to see the current status: Pending, Confirmed, Processing, Shipped or Delivered.\n\nNeed to change an address or item? Contact us as soon as possible with your order number. If the order hasn't been dispatched, we'll do our best to help."
  },
  {
    group: "Payments",
    q: "How much do products cost?",
    a: "All prices are per piece and in Nepalese Rupees (NPR).\n\n• Single stickers: Rs. 70 each.\n• Badges: 58 mm Rs. 200; 32 mm Rs. 100.\n• Posters (12 × 18 in): Rs. 200 per piece.\n• 12-piece sticker sheets: price to be announced (TBA).\n• Band stickers, merch, laptop wraps, band posters and wall murals: price to be announced (TBA).\n\nAnything marked “Price TBA” can't be added to a bag or ordered yet. Open its product page and hit “Ask about this piece” (or email hello@stickynepal.com) and we'll reply with the price as soon as it's announced.",
    id: "pricing"
  },
  {
    group: "Payments",
    q: "Which payment methods do you accept?",
    a: "Cash on Delivery is available for physical orders when configured. eSewa and Khalti are designed into the checkout but are NOT connected yet — we never pretend a gateway works when it doesn't. In local development a clearly marked Test Checkout flow is available. Bank transfer can be enabled by the store owner with manual verification."
  },
  {
    group: "Payments",
    q: "What is the Test Checkout option?",
    a: "It's a development-only flow that marks an order as paid with simulated payment so you can test the full checkout, order confirmation and order management experience. No money moves and no gateway is contacted. It is disabled automatically in production."
  },
  {
    group: "Products & sizing",
    q: "How do the tees and hoodies fit?",
    a: "Tees are relaxed and boxy with drop shoulders; the Underground Oversized Tee is deliberately one size bigger — size down for a regular fit. Hoodies are a relaxed unisex fit. Each clothing product page includes a size guide with flat garment measurements (chest and length in inches). Allow ±1.5 cm tolerance."
  },
  {
    group: "Products & sizing",
    q: "Are the stickers weatherproof?",
    a: "Yes. Every sticker — including the Band Stickers line — is printed on UV-resistant die-cut vinyl and sealed with a laminate that is waterproof, heat-resistant and weatherproof. Rain, spills, direct sun, cold and humidity won't peel, crack or fade the print, so they handle laptop lids, water bottles, bike frames, notebooks and everyday outdoor life. For best life, clean and dry the surface before sticking.\n\nWall murals and laptop wraps get the same treatment: a waterproof, heat-resistant, wipe-clean laminate that won't lift or fade when the weather changes."
  },
  {
    group: "Products & sizing",
    q: "How do laptop wraps fit?",
    a: "Laptop wraps are precision-cut vinyl skins printed with our artwork. Pick the size that matches your machine — 13\", 14\" or 15–16\" — and clean the lid with the included wipe before applying. The wrap goes on the outer lid only; it leaves ports, vents and the hinge clear."
  },
  {
    group: "Products & sizing",
    q: "How are posters packed?",
    a: "Every poster is printed to order on heavyweight paper and rolled in a rigid kraft tube so it arrives without creases.\n\nOur Posters line comes in one size, 12 × 18 in, at Rs. 200 per piece. The unofficial, fan-made Band Posters series lists A3 and A2 options, with prices to be announced (TBA) for now.\n\nBand Posters are tribute artwork made by fans and are not affiliated with or endorsed by the bands."
  },
  {
    group: "Products & sizing",
    q: "Can I get custom stickers?",
    a: "Yes — custom stickers are available. We print your own artwork, band logo, shop sticker or event giveaway on the same waterproof, heat-resistant, weatherproof vinyl as our singles. Email hello@stickynepal.com (or use the Contact page) with your design, size and quantity and we'll quote you. The 12-piece sticker sheet is also priced TBA for now."
  },
  {
    group: "Products & sizing",
    q: "Do you accept returns or exchanges?",
    a: "Because most items are produced in small runs, we only accept returns or exchanges for damaged or incorrect items. If something arrives wrong, email hello@stickynepal.com within 48 hours of delivery with your order number and a photo — we'll make it right. Wall murals are printed and cut to order, so please measure your wall carefully before ordering."
  },
  {
    group: "Band stickers & wall murals",
    q: "Are the band stickers and band posters official?",
    a: "No. Every Band Sticker and Band Poster is unofficial, fan-made tribute artwork — not affiliated with, sponsored by or endorsed by the bands. We print them in small runs because we love the records, and we say so plainly on every product page."
  },
  {
    group: "Band stickers & wall murals",
    q: "How do the wall murals work?",
    id: "mural",
    a: "Wallpapers are physical, large-format peel-and-stick wall murals — not screen downloads. Each design comes as a single panel (2 × 4 ft) or a two-panel set (4 × 4 ft). We print to order on repositionable matte vinyl, roll it, and ship it across Nepal.\n\nClean, dry, smooth walls work best. Peel and press from the top down, smoothing out air bubbles as you go, and trim the edges with a sharp blade if needed."
  },
  {
    group: "Band stickers & wall murals",
    q: "How do I measure my wall for a mural?",
    a: "Measure the width and height of the area you want to cover, then pick the panel set that fits or overlaps slightly. When in doubt, message us through the Contact page with your wall dimensions and a photo — we'll tell you which option fits best and how the panels line up."
  },
  {
    group: "Wholesale & collabs",
    q: "Do you do wholesale, custom commissions or collabs?",
    a: "We're open to stockists, café/shop collaborations, artist collaborations and custom designs for events. Drop us a note through the Contact page with what you have in mind, quantities and timelines. We'll reply within 2–3 working days."
  }
];

const GROUPS = ["Orders & delivery", "Payments", "Products & sizing", "Band stickers & wall murals", "Wholesale & collabs"];

export function FaqAccordion() {
  const [open, setOpen] = useState<number | null>(0);
  const [group, setGroup] = useState<string>("All");

  const visible = FAQS.map((f, i) => ({ ...f, i })).filter((f) => group === "All" || f.group === group);

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
        {["All", ...GROUPS].map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => {
              setGroup(g);
              setOpen(null);
            }}
            className={clsx(
              "border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
              group === g
                ? "border-acid bg-acid text-ink"
                : "border-line text-bone/75 hover:border-bone/50 hover:text-bone"
            )}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="border-t border-line">
        {visible.map((f) => {
          const isOpen = open === f.i;
          return (
            <div key={f.q} id={f.id} className="scroll-mt-28 border-b border-line">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : f.i)}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${f.i}`}
                className="flex w-full items-start justify-between gap-5 py-5 text-left transition-colors hover:text-acid sm:py-6"
              >
                <span>
                  <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.2em] text-ash">{f.group}</span>
                  <span className="font-condensed text-[21px] font-bold uppercase leading-tight tracking-[0.04em] text-bone sm:text-[24px]">
                    {f.q}
                  </span>
                </span>
                <span
                  className={clsx(
                    "mt-1 flex h-8 w-8 shrink-0 items-center justify-center border transition-colors",
                    isOpen ? "border-acid bg-acid text-ink" : "border-line text-bone"
                  )}
                >
                  {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-panel-${f.i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="max-w-3xl space-y-4 pb-7 pr-4 text-[15px] leading-[1.8] text-bone/80">
                      {f.a.split("\n\n").map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
        {visible.length === 0 && (
          <p className="py-10 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-ash">
            Nothing here yet — ask us directly.
          </p>
        )}
      </div>
    </div>
  );
}
