import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bookmark, Lock, Mail, ShoppingBag, UserRound } from "lucide-react";
import { InfoHero } from "@/components/info/info-hero";

export const metadata: Metadata = {
  title: "Account & Order Help",
  description:
    "StickyNepal uses guest checkout — every order gets a private confirmation and tracking link. Here's how to find your order, or sign in as store staff.",
  alternates: { canonical: "/account" },
  robots: { index: false, follow: true }
};

const STEPS = [
  {
    icon: ShoppingBag,
    title: "You checked out as a guest",
    copy: "No password, no account creation, no inbox spam. Your order is tied to a private confirmation page created at checkout."
  },
  {
    icon: Bookmark,
    title: "That page is your order hub",
    copy: "Bookmark the confirmation link (it includes a private token). It shows your receipt, live order status and delivery details."
  },
  {
    icon: Mail,
    title: "Lost the link?",
    copy: "Email stickynepal@gmail.com from the address you used at checkout, include your order number if you have it, and we'll help you out."
  }
];

export default function AccountPage() {
  return (
    <>
      <InfoHero
        label="Account"
        code="ID"
        eyebrow="Account / Guest checkout first"
        title={
          <>
            No password.
            <br />
            <span className="text-outline">No problem.</span>
          </>
        }
        description={
          <p>
            StickyNepal keeps checkout fast and guest-first. You don&apos;t need an account to order or track your
            delivery — every order gets its own private link. Here&apos;s how it works.
          </p>
        }
      />

      <section className="relative overflow-hidden bg-ink py-14 sm:py-20">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="container-x relative grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-5 flex items-center gap-2">
              <span className="h-1.5 w-6 bg-acid" /> (01) — Your order, without an account
            </p>
            <h2 className="font-display text-[clamp(2.6rem,5vw,4.6rem)] uppercase leading-[0.88] text-bone">
              How to find
              <br />
              <span className="text-outline">your order.</span>
            </h2>

            <ol className="mt-8 space-y-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4 border border-line bg-coal p-5 sm:p-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-line bg-ink text-acid">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash">Step 0{i + 1}</p>
                    <h3 className="mt-1 font-condensed text-[21px] font-bold uppercase leading-tight tracking-[0.05em] text-bone">
                      {s.title}
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-ash">{s.copy}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-acid">
                Continue shopping <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn-outline">
                Get order help
              </Link>
            </div>

            <div className="mt-8 border border-violet/50 bg-violet/15 p-5 sm:p-6">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-acid">Why no customer login?</p>
              <p className="mt-2 text-[14px] leading-relaxed text-bone/80">
                We&apos;d rather not collect and store another password just to let you buy a sticker. Guest checkout
                is faster, more private and works better on slow mobile connections. A full customer account area
                (saved addresses, order history) is on the roadmap — for now, your private order link is the key.
              </p>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="space-y-4 lg:sticky lg:top-[100px]">
              <div className="relative overflow-hidden border border-line bg-[#0D0B14] p-6 sm:p-7">
                <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-violet/30 blur-[60px]" />
                <div className="bg-grid-fine pointer-events-none absolute inset-0 opacity-40" />
                <div className="relative">
                  <span className="flex h-11 w-11 items-center justify-center border border-line bg-ink text-lilac">
                    <UserRound className="h-5 w-5" />
                  </span>
                  <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-acid">Store staff only</p>
                  <h2 className="mt-2 font-display text-[34px] uppercase leading-[0.9] text-bone">
                    Admin dashboard
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-ash">
                    Manage products, inventory, categories, orders and view store statistics. Protected by
                    password-hashed admin authentication and signed, HTTP-only session cookies.
                  </p>
                  <Link href="/admin/login" className="btn-outline mt-5 w-full">
                    <Lock className="h-4 w-4" /> Staff sign in
                  </Link>
                  <p className="mt-3 font-mono text-[9px] uppercase leading-relaxed tracking-[0.12em] text-ash/65">
                    Customers don&apos;t need this. Admin routes are never exposed through the storefront navigation.
                  </p>
                </div>
              </div>

              <div className="border border-line bg-coal p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-acid">Quick links</p>
                <ul className="mt-3 space-y-2.5">
                  {[
                    { label: "Shipping rates & delivery", href: "/shipping" },
                    { label: "FAQs — orders, sizing, band stickers", href: "/faqs" },
                    { label: "Wallpapers — café wall murals", href: "/wallpapers" }
                  ].map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="link-underline inline-flex items-center gap-1.5 font-condensed text-[16px] font-semibold uppercase tracking-[0.08em] text-bone/80 hover:text-acid"
                      >
                        {l.label} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
