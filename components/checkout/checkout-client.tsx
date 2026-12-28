"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  ChevronDown,
  FlaskConical,
  Landmark,
  Loader2,
  Lock,
  Pencil,
  ShieldCheck,
  Smartphone,
  Wallet
} from "lucide-react";
import { clsx } from "clsx";
import { useStore } from "@/components/store-provider";
import { ArtImage } from "@/components/art-image";
import { formatNPR } from "@/lib/money";
import { DISTRICTS_BY_PROVINCE, PROVINCES, type Province } from "@/lib/constants";
import { SHIPPING_RATES_PAISA } from "@/lib/shipping";
import type { PaymentMethodPublic } from "@/lib/types";

type FormState = {
  fullName: string;
  phone: string;
  email: string;
  province: string;
  district: string;
  city: string;
  addressLine: string;
  notes: string;
};

type FieldErrors = Partial<Record<keyof FormState, string>>;

const INITIAL_FORM: FormState = {
  fullName: "",
  phone: "",
  email: "",
  province: "Bagmati Province",
  district: "",
  city: "",
  addressLine: "",
  notes: ""
};

function paymentIcon(id: string) {
  switch (id) {
    case "COD":
      return Banknote;
    case "ESEWA":
      return Wallet;
    case "KHALTI":
      return Smartphone;
    case "BANK_TRANSFER":
      return Landmark;
    case "TEST":
      return FlaskConical;
    default:
      return Wallet;
  }
}

function validateForm(form: FormState): FieldErrors {
  const e: FieldErrors = {};
  if (form.fullName.trim().length < 2) e.fullName = "Please enter your full name.";
  const digits = form.phone.replace(/\D/g, "");
  if (!/^[0-9+\-\s()]{7,18}$/.test(form.phone.trim()) || digits.length < 7)
    e.phone = "Enter a valid phone number (e.g. 98XXXXXXXX).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter a valid email address.";
  if (!PROVINCES.includes(form.province as Province)) e.province = "Choose your province.";
  const districts = DISTRICTS_BY_PROVINCE[form.province as Province] || [];
  if (!form.district || !districts.includes(form.district)) e.district = "Choose your district.";
  if (form.city.trim().length < 2) e.city = "Enter your municipality or city.";
  if (form.addressLine.trim().length < 8) e.addressLine = "Enter your full delivery address (ward, street, landmark).";
  if (form.notes.length > 500) e.notes = "Notes must be under 500 characters.";
  return e;
}

export function CheckoutClient({ methods }: { methods: PaymentMethodPublic[] }) {
  const { cart, cartLoading, setCartOpen, refreshCart, notify } = useStore();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [payment, setPayment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // A method is usable when it is enabled in store settings.
  const methodUsable = (m: PaymentMethodPublic) => m.enabled;
  const usable = useMemo(() => methods.filter(methodUsable), [methods]);
  const methodReason = (m: PaymentMethodPublic) =>
    m.enabled ? undefined : m.reason || "Not available right now.";

  // Pick a sensible default / repair selection when the bag changes.
  useEffect(() => {
    if (!cart) return;
    if (payment && usable.some((m) => m.id === payment)) return;
    const preferred = usable.find((m) => m.id === "COD") ?? usable[0];
    setPayment(preferred?.id ?? "");
  }, [cart, usable, payment]);

  const selectedMethod = methods.find((m) => m.id === payment) ?? null;

  const districts = DISTRICTS_BY_PROVINCE[form.province as Province] || [];

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "province" && value !== prev.province) next.district = "";
      return next;
    });
    if (submitted && errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (apiError) setApiError(null);
  }

  function onBlurField(key: keyof FormState) {
    if (!submitted) return;
    const errs = validateForm(form);
    setErrors((prev) => ({ ...prev, [key]: errs[key] }));
  }

  const shippingPaisa = useMemo(() => {
    if (!cart) return 0;
    if (cart.subtotalPaisa <= 0) return 0;
    if (cart.subtotalPaisa >= cart.freeShippingThresholdPaisa) return 0;
    return SHIPPING_RATES_PAISA[form.province] ?? 12000;
  }, [cart, form.province]);

  const totalPaisa = (cart?.subtotalPaisa ?? 0) + shippingPaisa;
  const unavailableItems = useMemo(() => (cart?.items ?? []).filter((i) => !i.available), [cart]);
  const hasUnavailable = unavailableItems.length > 0;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitted(true);
    setApiError(null);
    if (hasUnavailable) {
      setApiError("Some items in your bag are no longer available — price TBA or stock changed. Remove them from your bag to check out.");
      return;
    }

    const errs = validateForm(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      const firstKey = Object.keys(errs)[0];
      const el = formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`);
      el?.focus();
      return;
    }
    if (!payment || !selectedMethod || !methodUsable(selectedMethod)) {
      setApiError("Please choose an available payment method.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          ...form,
          notes: form.notes.trim() || undefined,
          paymentMethod: payment
        })
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        orderNumber?: string;
        accessToken?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.orderNumber || !data.accessToken) {
        const msg = data.error || "Could not place your order. Nothing was charged — please try again.";
        setApiError(msg);
        notify(msg, "error");
        await refreshCart();
        setSubmitting(false);
        return;
      }
      // The order has already cleared the server cart. Open the receipt
      // directly so a cart refresh cannot strand the customer on an empty bag.
      const orderPath = `/order/${encodeURIComponent(data.orderNumber)}`;
      window.location.replace(`${orderPath}?token=${encodeURIComponent(data.accessToken)}`);
    } catch {
      const msg = "Connection interrupted. Check your bag and contact us if it is empty before placing another order.";
      setApiError(msg);
      notify(msg, "error");
      setSubmitting(false);
    }
  }

  /* ───────────── loading / empty states ───────────── */
  if (cartLoading && !cart) {
    return (
      <div className="container-x py-16">
        <div className="h-16 w-2/3 animate-pulse bg-iron" />
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse bg-iron" />
            ))}
          </div>
          <div className="h-[420px] animate-pulse bg-iron lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <section className="relative overflow-hidden bg-ink py-24 sm:py-32">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute right-1/4 top-1/4 h-80 w-80 rounded-full bg-violet/25 blur-[100px]" />
        <div className="container-x relative text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-acid">Checkout / Bag empty</p>
          <h1 className="mx-auto mt-4 max-w-3xl font-display text-[clamp(3rem,8vw,7rem)] uppercase leading-[0.86] text-bone">
            Nothing to
            <br />
            <span className="text-outline">check out.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-ash">
            Your bag is empty — unless you count good intentions. Let&apos;s find you something worth sticking.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-acid">
              Browse the collection <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/wallpapers" className="btn-outline">
              Browse wall murals
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="relative overflow-hidden bg-ink">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-35" />
      <div className="pointer-events-none absolute -right-32 top-0 h-[420px] w-[420px] rounded-full bg-violet/20 blur-[120px]" />

      <div className="container-x relative pb-20 pt-8 sm:pt-10">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
          <Link href="/" className="transition-colors hover:text-acid">
            Home
          </Link>
          <span>/</span>
          <Link href="/shop" className="transition-colors hover:text-acid">
            Shop
          </Link>
          <span>/</span>
          <span className="text-bone">Checkout</span>
        </nav>

        <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow mb-4 flex items-center gap-2">
              <span className="h-1.5 w-6 bg-acid" /> Checkout / Secure order
            </p>
            <h1 className="font-display text-[clamp(3.2rem,7.6vw,7rem)] uppercase leading-[0.84] text-bone">
              Almost <span className="text-outline">yours.</span>
            </h1>
          </div>
          <p className="max-w-sm pb-2 text-sm leading-relaxed text-ash">
            Fill in your delivery details and pick how you want to pay. Totals are recalculated on the server before
            your order is confirmed.
          </p>
        </div>

        <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: form */}
          <div className="lg:col-span-7">
            {/* 01 Contact */}
            <fieldset className="border border-line bg-coal">
              <legend className="sr-only">Contact details</legend>
              <div className="flex items-center gap-3 border-b border-line px-5 py-4 sm:px-6">
                <span className="flex h-7 w-7 items-center justify-center bg-acid font-mono text-[11px] font-bold text-ink">
                  01
                </span>
                <h2 className="font-condensed text-[21px] font-bold uppercase tracking-[0.08em] text-bone">
                  Who&apos;s it for?
                </h2>
              </div>
              <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
                <div className="sm:col-span-2">
                  <label htmlFor="fullName" className="field-label">
                    Full name <span className="text-acid">*</span>
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(e) => setField("fullName", e.target.value)}
                    onBlur={() => onBlurField("fullName")}
                    placeholder="e.g. Aayush Shrestha"
                    className={clsx("field", errors.fullName && "!border-[#ff8f7a]")}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? "err-fullName" : undefined}
                  />
                  {errors.fullName && (
                    <p id="err-fullName" className="field-error">
                      {errors.fullName}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="phone" className="field-label">
                    Phone number <span className="text-acid">*</span>
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setField("phone", e.target.value)}
                    onBlur={() => onBlurField("phone")}
                    placeholder="98XXXXXXXX"
                    className={clsx("field", errors.phone && "!border-[#ff8f7a]")}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "err-phone" : "hint-phone"}
                  />
                  {errors.phone ? (
                    <p id="err-phone" className="field-error">
                      {errors.phone}
                    </p>
                  ) : (
                    <p id="hint-phone" className="mt-1.5 font-mono text-[10px] text-ash/60">
                      Our courier will call this number before delivery.
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="email" className="field-label">
                    Email address <span className="text-acid">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setField("email", e.target.value)}
                    onBlur={() => onBlurField("email")}
                    placeholder="you@example.com"
                    className={clsx("field", errors.email && "!border-[#ff8f7a]")}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "err-email" : "hint-email"}
                  />
                  {errors.email ? (
                    <p id="err-email" className="field-error">
                      {errors.email}
                    </p>
                  ) : (
                    <p id="hint-email" className="mt-1.5 font-mono text-[10px] text-ash/60">
                      Order confirmation and status updates are tied to this order link.
                    </p>
                  )}
                </div>
              </div>
            </fieldset>

            {/* 02 Delivery */}
            <fieldset className="mt-5 border border-line bg-coal">
              <legend className="sr-only">Delivery address</legend>
              <div className="flex items-center gap-3 border-b border-line px-5 py-4 sm:px-6">
                <span className="flex h-7 w-7 items-center justify-center bg-acid font-mono text-[11px] font-bold text-ink">
                  02
                </span>
                <h2 className="font-condensed text-[21px] font-bold uppercase tracking-[0.08em] text-bone">
                  Where&apos;s it going?
                </h2>
              </div>
              <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
                <div>
                  <label htmlFor="province" className="field-label">
                    Province <span className="text-acid">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="province"
                      name="province"
                      value={form.province}
                      onChange={(e) => setField("province", e.target.value)}
                      onBlur={() => onBlurField("province")}
                      className={clsx("field appearance-none pr-10", errors.province && "!border-[#ff8f7a]")}
                      aria-invalid={Boolean(errors.province)}
                    >
                      <option value="">Select province</option>
                      {PROVINCES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-acid" />
                  </div>
                  {errors.province && <p className="field-error">{errors.province}</p>}
                </div>
                <div>
                  <label htmlFor="district" className="field-label">
                    District <span className="text-acid">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="district"
                      name="district"
                      value={form.district}
                      onChange={(e) => setField("district", e.target.value)}
                      onBlur={() => onBlurField("district")}
                      disabled={!form.province}
                      className={clsx(
                        "field appearance-none pr-10 disabled:cursor-not-allowed disabled:opacity-50",
                        errors.district && "!border-[#ff8f7a]"
                      )}
                      aria-invalid={Boolean(errors.district)}
                    >
                      <option value="">{form.province ? "Select district" : "Choose province first"}</option>
                      {districts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-acid" />
                  </div>
                  {errors.district && <p className="field-error">{errors.district}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="city" className="field-label">
                    Municipality / City <span className="text-acid">*</span>
                  </label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={(e) => setField("city", e.target.value)}
                    onBlur={() => onBlurField("city")}
                    placeholder="e.g. Kathmandu Metropolitan City"
                    className={clsx("field", errors.city && "!border-[#ff8f7a]")}
                    aria-invalid={Boolean(errors.city)}
                  />
                  {errors.city && <p className="field-error">{errors.city}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="addressLine" className="field-label">
                    Full delivery address <span className="text-acid">*</span>
                  </label>
                  <textarea
                    id="addressLine"
                    name="addressLine"
                    rows={3}
                    autoComplete="street-address"
                    value={form.addressLine}
                    onChange={(e) => setField("addressLine", e.target.value)}
                    onBlur={() => onBlurField("addressLine")}
                    placeholder="Ward no., street / tole, house no., nearest landmark"
                    className={clsx("field resize-y", errors.addressLine && "!border-[#ff8f7a]")}
                    aria-invalid={Boolean(errors.addressLine)}
                  />
                  {errors.addressLine && <p className="field-error">{errors.addressLine}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="notes" className="field-label">
                    Order notes <span className="text-ash/60">(optional)</span>
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setField("notes", e.target.value)}
                    placeholder="Size doubts, delivery landmarks, gift note…"
                    className="field resize-y"
                    maxLength={500}
                  />
                </div>
              </div>
            </fieldset>

            {/* 03 Payment */}
            <fieldset className="mt-5 border border-line bg-coal">
              <legend className="sr-only">Payment method</legend>
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center bg-acid font-mono text-[11px] font-bold text-ink">
                    03
                  </span>
                  <h2 className="font-condensed text-[21px] font-bold uppercase tracking-[0.08em] text-bone">
                    How do you want to pay?
                  </h2>
                </div>
                <Lock className="hidden h-4 w-4 text-ash sm:block" />
              </div>
              <div className="p-5 sm:p-6">
                <div className="space-y-2.5" role="radiogroup" aria-label="Payment method">
                  {methods.map((m) => {
                    const Icon = paymentIcon(m.id);
                    const usableM = methodUsable(m);
                    const active = payment === m.id && usableM;
                    const reason = methodReason(m);
                    return (
                      <label
                        key={m.id}
                        className={clsx(
                          "relative flex cursor-pointer items-start gap-3.5 border p-4 transition-all",
                          active ? "border-acid bg-acid/[0.06]" : "border-line hover:border-bone/40",
                          !usableM && "cursor-not-allowed border-line/60 bg-ink/30 opacity-60 hover:border-line/60"
                        )}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={m.id}
                          checked={active}
                          disabled={!usableM || submitting}
                          onChange={() => {
                            setPayment(m.id);
                            if (apiError) setApiError(null);
                          }}
                          className="sr-only"
                        />
                        <span
                          className={clsx(
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                            active ? "border-acid bg-acid" : "border-line bg-transparent"
                          )}
                          aria-hidden="true"
                        >
                          {active && <span className="h-2 w-2 rounded-full bg-ink" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <Icon className={clsx("h-4 w-4", active ? "text-acid" : "text-ash")} />
                            <span className="font-condensed text-[18px] font-bold uppercase leading-none tracking-[0.06em] text-bone">
                              {m.label}
                            </span>
                            {m.badge && (
                              <span
                                className={clsx(
                                  "px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.14em]",
                                  m.enabled
                                    ? m.kind === "test"
                                      ? "bg-violet text-bone"
                                      : "bg-acid text-ink"
                                    : "bg-line text-ash"
                                )}
                              >
                                {m.badge}
                              </span>
                            )}
                          </span>
                          <span className="mt-1.5 block text-[13px] leading-relaxed text-ash">{m.description}</span>
                          {reason && (
                            <span className="mt-1.5 block font-mono text-[10px] uppercase tracking-[0.08em] text-ash/70">
                              {usableM ? "" : reason}
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  {selectedMethod && selectedMethod.enabled && (
                    <motion.div
                      key={selectedMethod.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className={clsx(
                        "mt-4 border-l-2 px-4 py-3 text-[13px] leading-relaxed",
                        selectedMethod.kind === "test"
                          ? "border-lilac bg-violet/15 text-bone/85"
                          : "border-acid/60 bg-ink text-bone/80"
                      )}
                    >
                      <p className="whitespace-pre-line">{selectedMethod.instructions}</p>
                      {selectedMethod.kind === "test" && (
                        <p className="mt-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-acid">
                          Clearly marked test flow — never enabled in production.
                        </p>
                      )}
                      {selectedMethod.id === "BANK_TRANSFER" && selectedMethod.bankDetails && (
                        <pre className="mt-2 whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-bone">
                          {selectedMethod.bankDetails}
                        </pre>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {usable.length === 0 && (
                  <div className="mt-4 border border-[#ff8f7a]/50 bg-[#ff8f7a]/10 px-4 py-3 text-[13px] leading-relaxed text-bone/85">
                    No payment method is currently available for this bag. If you&apos;re running locally, enable{" "}
                    <code className="font-mono text-acid">PAYMENT_TEST_MODE</code> and{" "}
                    <code className="font-mono text-acid">PAYMENT_COD_ENABLED</code> in <code>.env</code>.
                  </div>
                )}
              </div>
            </fieldset>
          </div>

          {/* Right: summary */}
          <aside className="lg:col-span-5">
            <div className="border border-line bg-[#0D0D0D] lg:sticky lg:top-[94px]">
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-acid">Your order</p>
                  <h2 className="font-display text-[28px] uppercase leading-none text-bone">Order summary</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="inline-flex items-center gap-1.5 border border-line px-3 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-bone/80 transition-colors hover:border-acid hover:text-acid"
                >
                  <Pencil className="h-3 w-3" /> Edit bag
                </button>
              </div>

              <ul className="max-h-[300px] divide-y divide-line/60 overflow-y-auto px-5 sm:px-6">
                {cart.items.map((item) => (
                  <li key={item.id} className="flex gap-3.5 py-4">
                    <div className="relative h-[74px] w-[60px] shrink-0 overflow-hidden border border-line bg-coal">
                      <ArtImage src={item.image} alt={item.name} fill sizes="60px" className="object-cover" />
                      <span className="absolute -right-0 -top-0 flex h-5 min-w-[20px] items-center justify-center bg-acid px-1 font-mono text-[9px] font-bold text-ink">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-condensed text-[17px] font-bold uppercase leading-[1.05] tracking-[0.04em] text-bone">
                          {item.name}
                        </p>
                        <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ash">
                          {item.categoryName}
                          {item.variantLabel ? ` · ${item.variantLabel}` : ""}
                        </p>
                        {item.quantity > 1 && (
                          <p className="mt-1 font-mono text-[9px] text-ash/70">
                            {formatNPR(item.unitPricePaisa)} × {item.quantity}
                          </p>
                        )}
                        {item.priceTba ? (
                          <p className="mt-1.5 font-mono text-[9px] uppercase tracking-wide text-[#ff8f7a]">
                            Price TBA — remove this item to check out
                          </p>
                        ) : !item.available ? (
                          <p className="mt-1.5 font-mono text-[9px] uppercase tracking-wide text-[#ff8f7a]">
                            Stock changed — remove or lower this item to check out
                          </p>
                        ) : null}
                      </div>
                      <p className="shrink-0 font-mono text-[12px] font-bold text-bone">
                        {formatNPR(item.lineTotalPaisa)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="border-t border-line px-5 py-4 sm:px-6">
                <dl className="space-y-2.5 font-mono text-[12px]">
                  <div className="flex items-center justify-between">
                    <dt className="text-ash">Subtotal</dt>
                    <dd className="text-bone">{formatNPR(cart.subtotalPaisa)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-ash">
                      Shipping fee
                      <span className="block font-sans text-[10px] normal-case text-ash/60">
                        {form.province || "Select province"} · {districts.length ? form.district || "district at delivery" : ""}
                      </span>
                    </dt>
                    <dd className={clsx(shippingPaisa === 0 ? "text-acid" : "text-bone")}>
                      {shippingPaisa === 0 ? "FREE" : formatNPR(shippingPaisa)}
                    </dd>
                  </div>
                  {shippingPaisa > 0 && (
                    <div className="flex items-center justify-between gap-4 border-t border-line/60 pt-2.5">
                      <dt className="text-ash/80">Spend {formatNPR(cart.freeShippingThresholdPaisa - cart.subtotalPaisa)} more</dt>
                      <dd className="text-acid">→ FREE shipping</dd>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between border-t border-line pt-3.5">
                    <dt className="font-condensed text-[18px] font-bold uppercase tracking-[0.12em] text-bone">
                      Total
                    </dt>
                    <dd className="font-mono text-[22px] font-bold text-acid">{formatNPR(totalPaisa)}</dd>
                  </div>
                </dl>
                <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ash/65">
                  All amounts in Nepalese Rupees (NPR) · Final total is verified server-side
                </p>
              </div>

              <div className="border-t border-line px-5 py-5 sm:px-6">
                {apiError && (
                  <div
                    role="alert"
                    className="mb-4 flex items-start gap-2.5 border border-[#ff8f7a]/50 bg-[#ff8f7a]/10 px-3.5 py-3 text-[13px] leading-relaxed text-bone"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8f7a]" />
                    <span>{apiError}</span>
                  </div>
                )}
                {hasUnavailable && !apiError && (
                  <p className="mb-3 border border-[#ff8f7a]/50 bg-[#ff8f7a]/10 px-3.5 py-3 font-mono text-[10px] uppercase leading-relaxed tracking-wide text-bone">
                    {unavailableItems.some((i) => i.priceTba)
                      ? "An item in your bag is now priced TBA. Remove it from your bag to check out."
                      : "Stock changed for an item in your bag. Remove or lower it to check out."}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting || usable.length === 0 || !selectedMethod || hasUnavailable}
                  className="btn-acid h-[56px] w-full !px-4 text-[16px]"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Placing your order…
                    </>
                  ) : (
                    <>
                      Place order — {formatNPR(totalPaisa)} <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-ash/70">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-acid" /> No hidden fees
                  </span>
                  <button
                    type="button"
                    onClick={() => setCartOpen(true)}
                    className="inline-flex items-center gap-1.5 text-bone/70 transition-colors hover:text-acid"
                  >
                    <ArrowLeft className="h-3 w-3" /> Back to bag
                  </button>
                </div>
                {selectedMethod?.kind === "test" && (
                  <p className="mt-4 border border-violet/40 bg-violet/10 px-3.5 py-3 text-center font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-bone/75">
                    Test checkout selected — this places a real demo order in your local database with simulated
                    payment. No money moves.
                  </p>
                )}
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
