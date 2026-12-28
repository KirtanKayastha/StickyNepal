import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Layers, MapPin, Package, ReceiptText, Truck } from "lucide-react";
import { InfoHero } from "@/components/info/info-hero";
import { Reveal } from "@/components/reveal";
import { FREE_SHIPPING_THRESHOLD_PAISA, SHIPPING_RATES_PAISA } from "@/lib/shipping";
import { formatNPR } from "@/lib/money";

export const metadata: Metadata = {
  title: "Shipping Information — Rates & Delivery Across Nepal",
  description:
    "StickyNepal shipping rates across all seven provinces of Nepal. Dispatch times, free shipping over Rs. 2,500, poster tube and rolled mural packaging, Cash on Delivery and order tracking.",
  alternates: { canonical: "/shipping" },
  openGraph: {
    title: "Shipping Information — StickyNepal",
    description: "Rates, timelines and packaging for physical orders across Nepal — stickers, badge orders, posters, wall murals and more.",
    url: "/shipping",
    images: [{ url: "/og/home.png", width: 1200, height: 630, alt: "StickyNepal" }]
  }
};

const PROVINCE_ROWS: { province: string; days: string }[] = [
  { province: "Bagmati Province", days: "1–3 working days" },
  { province: "Gandaki Province", days: "2–5 working days" },
  { province: "Lumbini Province", days: "2–5 working days" },
  { province: "Madhesh Province", days: "2–5 working days" },
  { province: "Koshi Province", days: "2–5 working days" },
  { province: "Karnali Province", days: "3–7 working days" },
  { province: "Sudurpashchim Province", days: "3–7 working days" }
];

export default function ShippingPage() {
  const free = formatNPR(FREE_SHIPPING_THRESHOLD_PAISA);
  return (
    <>
      <InfoHero
        label="Shipping"
        code="NP"
        eyebrow="Shipping / Across all 7 provinces"
        title={
          <>
            From Kathmandu,
            <br />
            <span className="text-outline">with care.</span>
          </>
        }
        description={
          <p>
            Every order is packed by hand in Kathmandu and sent across Nepal. Here&apos;s exactly how long it takes, what
            it costs, and how posters and wall murals are packed.
          </p>
        }
      />

      {/* Rates */}
      <section className="relative overflow-hidden border-b border-line bg-ink py-14 sm:py-20">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="container-x relative grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-5 flex items-center gap-2">
              <span className="h-1.5 w-6 bg-acid" /> (01) — Shipping rates
            </p>
            <h2 className="font-display text-[clamp(2.6rem,5vw,4.6rem)] uppercase leading-[0.88] text-bone">
              Flat rates by province<span className="text-acid">.</span>
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ash">
              The exact shipping fee is calculated at checkout from the province you choose. One flat rate per order,
              no matter how many stickers, badges or tees you stack in the bag.
            </p>

            <div className="mt-7 overflow-x-auto border border-line bg-coal">
              <table className="w-full min-w-[520px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line bg-[#0D0D0D]">
                    <th className="px-4 py-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ash sm:px-5">
                      Province
                    </th>
                    <th className="px-4 py-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ash sm:px-5">
                      Delivery estimate*
                    </th>
                    <th className="px-4 py-3.5 text-right font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ash sm:px-5">
                      Flat rate
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {PROVINCE_ROWS.map((r) => (
                    <tr key={r.province} className="border-b border-line/70 last:border-b-0">
                      <td className="px-4 py-3.5 font-condensed text-[17px] font-bold uppercase tracking-[0.05em] text-bone sm:px-5">
                        {r.province}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-bone/75 sm:px-5">{r.days}</td>
                      <td className="px-4 py-3.5 text-right font-mono text-[13px] font-bold text-bone sm:px-5">
                        {formatNPR(SHIPPING_RATES_PAISA[r.province])}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 font-mono text-[10px] uppercase leading-relaxed tracking-[0.12em] text-ash/70">
              * After dispatch. Add a 2–4 working day dispatch window for physical items and 3–5 working days for
              posters, which are printed to order.
            </p>
          </div>

          <div className="lg:col-span-5">
            <Reveal>
              <div className="relative overflow-hidden border border-acid/40 bg-[#0E0F0A] p-6 sm:p-8">
                <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-acid/15 blur-[60px]" />
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-acid">Free shipping</p>
                <p className="mt-4 font-display text-[clamp(3rem,6vw,4.8rem)] uppercase leading-[0.86] text-bone">
                  Over {free}
                  <br />
                  <span className="text-outline-acid">ships free.</span>
                </p>
                <p className="mt-4 text-[15px] leading-relaxed text-ash">
                  Spend {free} or more on your order (stickers, badges, merch, posters, murals) and standard shipping is
                  on us, anywhere in Nepal. The discount applies automatically at checkout.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-bone/80">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-acid" /> Calculated on your bag subtotal before
                    shipping.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-acid" /> One flat rate per order, no matter how many
                    items.
                  </li>
                </ul>
              </div>
            </Reveal>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="border border-line bg-coal p-5">
                <Package className="h-5 w-5 text-violet" />
                <h3 className="mt-3 font-condensed text-[19px] font-bold uppercase tracking-[0.06em] text-bone">
                  Posters ship in tubes
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-ash">
                  Every poster is rolled in a rigid kraft tube so it arrives ready to frame — not folded, not creased.
                </p>
              </div>
              <div className="border border-line bg-coal p-5">
                <Layers className="h-5 w-5 text-violet" />
                <h3 className="mt-3 font-condensed text-[19px] font-bold uppercase tracking-[0.06em] text-bone">
                  Murals ship rolled
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-ash">
                  Wallpaper murals are printed to order on peel-and-stick vinyl, rolled and packed in a protective
                  sleeve so they arrive ready to paste up.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="border-b border-line bg-[#0B0B0B] py-14 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow mb-5 flex items-center gap-2">
              <span className="h-1.5 w-6 bg-violet" /> (02) — The fine print
            </p>
            <h2 className="font-display text-[clamp(2.6rem,4.6vw,4.2rem)] uppercase leading-[0.88] text-bone">
              Good to know
              <br />
              <span className="text-outline">before you order.</span>
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {[
              {
                icon: Truck,
                t: "Dispatch & delivery",
                c: "Physical items leave our Kathmandu studio within 2–4 working days (posters within 3–5 because they're printed to order). Once dispatched, delivery takes 1–3 days in the valley and 3–7 days outside. We'll call before delivery."
              },
              {
                icon: MapPin,
                t: "Address accuracy",
                c: "Please double-check your ward, street, landmark and phone number at checkout. If the courier can't reach you or the address is incomplete, the parcel may be returned and re-delivery could cost extra. Need a fix? Contact us quickly with your order number."
              },
              {
                icon: Package,
                t: "Cash on Delivery",
                c: "COD is available across Nepal when enabled. Please keep the exact amount ready — couriers may not carry change."
              },
              {
                icon: ReceiptText,
                t: "Order tracking",
                c: "Your order confirmation page is your private tracking page. Bookmark it and refresh to see status updates: Pending, Confirmed, Processing, Shipped or Delivered. Don't share the link — anyone with it can view your order details."
              }
            ].map((item) => (
              <div key={item.t} className="border border-line bg-coal p-5 sm:p-6">
                <item.icon className="h-5 w-5 text-acid" />
                <h3 className="mt-3 font-condensed text-[20px] font-bold uppercase tracking-[0.05em] text-bone">
                  {item.t}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ash">{item.c}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink py-14 sm:py-16">
        <div className="container-x flex flex-col items-start justify-between gap-5 border border-line bg-coal p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-acid">Still have a shipping question?</p>
            <p className="mt-2 font-condensed text-[24px] font-bold uppercase leading-tight tracking-[0.04em] text-bone">
              We&apos;re a message away.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="btn-acid">
              Contact us <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/faqs" className="btn-outline">
              Read FAQs
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
