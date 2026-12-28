"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload
} from "lucide-react";
import { clsx } from "clsx";
import { ArtImage } from "@/components/art-image";
import { MAX_LOW_STOCK_THRESHOLD, MAX_STOCK_QUANTITY, parseStockCount } from "@/lib/inventory-limits";

export type ProductFormImage = { url: string; alt: string };
export type ProductFormSpec = { key: string; value: string };
export type ProductFormVariant = {
  id?: string;
  label: string;
  sku: string;
  option1: string;
  option2: string;
  priceDeltaRupees: string;
  /** Cost price (CP) per piece for this option. Blank = inherit the product's CP. Admin-only. */
  costRupees: string;
  stock: string;
  lowStockThreshold: string;
  isDefault: boolean;
};
export type ProductFormInitial = {
  id?: string;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  /** Selling price (SP) per piece in NPR, as typed. Ignored while priceTba is true. */
  priceRupees: string;
  /** Cost price (CP) per piece in NPR. Admin-only; blank = not set / TBA. */
  costRupees: string;
  /** When true the storefront shows "Price TBA" and blocks ordering. */
  priceTba: boolean;
  compareAtPriceRupees: string;
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  isFeatured: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  specs: ProductFormSpec[];
  shippingInfo: string;
  careInfo: string;
  images: ProductFormImage[];
  variants: ProductFormVariant[];
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

function SectionCard({
  step,
  title,
  hint,
  children
}: {
  step: string;
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="border border-line bg-coal">
      <div className="border-b border-line px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center bg-acid font-mono text-[10px] font-bold text-ink">
            {step}
          </span>
          <h2 className="font-condensed text-[21px] font-bold uppercase tracking-[0.07em] text-bone">{title}</h2>
        </div>
        {hint && <p className="mt-2.5 text-[12.5px] leading-relaxed text-ash">{hint}</p>}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  hint
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint: string;
}) {
  return (
    <label
      className={clsx(
        "flex cursor-pointer items-start gap-3 border p-4 transition-colors",
        checked ? "border-acid/60 bg-acid/[0.05]" : "border-line bg-ink/40 hover:border-bone/35"
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
      />
      <span
        className={clsx(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border transition-colors",
          checked ? "border-acid bg-acid text-ink" : "border-line text-transparent"
        )}
        aria-hidden="true"
      >
        <Check className="h-3.5 w-3.5" />
      </span>
      <span>
        <span className="block font-condensed text-[18px] font-bold uppercase leading-none tracking-[0.05em] text-bone">
          {label}
        </span>
        <span className="mt-1.5 block text-[12px] leading-relaxed text-ash">{hint}</span>
      </span>
    </label>
  );
}

function Label({ htmlFor, children, required }: { htmlFor?: string; children: ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="field-label">
      {children} {required && <span className="text-acid">*</span>}
    </label>
  );
}

export function ProductForm({
  initial,
  categories
}: {
  initial: ProductFormInitial;
  categories: { id: string; name: string }[];
}) {
  const isEdit = Boolean(initial.id);
  const [form, setForm] = useState<ProductFormInitial>(initial);
  const [originalVariants] = useState(initial.variants);
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  function patch(p: Partial<ProductFormInitial>) {
    setForm((f) => ({ ...f, ...p }));
  }

  function fail(message: string) {
    setError(message);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function setImages(images: ProductFormImage[]) {
    patch({ images });
  }
  function updateImage(index: number, p: Partial<ProductFormImage>) {
    setImages(form.images.map((img, i) => (i === index ? { ...img, ...p } : img)));
  }
  function moveImage(index: number, dir: -1 | 1) {
    const next = [...form.images];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setImages(next);
  }
  function addImage() {
    setImages([...form.images, { url: "", alt: "" }]);
  }
  function removeImage(index: number) {
    setImages(form.images.filter((_, i) => i !== index));
  }

  async function uploadFile(file: File, index?: number) {
    const key = index != null ? `img-${index}` : "img-new";
    setUploading(key);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !data.ok || !data.url) {
        fail(data.error || "Image upload failed.");
        return;
      }
      if (index != null) {
        updateImage(index, { url: data.url });
      } else {
        setImages([...form.images, { url: data.url, alt: form.name || "" }]);
      }
    } catch {
      fail("Network error while uploading. Try again.");
    } finally {
      setUploading(null);
    }
  }

  function setSpecs(specs: ProductFormSpec[]) {
    patch({ specs });
  }
  function setVariants(variants: ProductFormVariant[]) {
    patch({ variants });
  }
  function updateVariant(index: number, p: Partial<ProductFormVariant>) {
    setVariants(form.variants.map((v, i) => (i === index ? { ...v, ...p } : v)));
  }
  function addVariant() {
    const n = form.variants.length + 1;
    setVariants([
      ...form.variants,
      {
        label: "",
        sku: `${form.sku || "SN-NEW"}-${String(n).padStart(2, "0")}`,
        option1: "",
        option2: "",
        priceDeltaRupees: "0",
        costRupees: "",
        stock: "0",
        lowStockThreshold: "5",
        isDefault: form.variants.length === 0
      }
    ]);
  }
  function removeVariant(index: number) {
    const next = form.variants.filter((_, i) => i !== index);
    if (next.length > 0 && !next.some((v) => v.isDefault)) next[0] = { ...next[0], isDefault: true };
    setVariants(next);
  }
  function setDefaultVariant(index: number) {
    setVariants(form.variants.map((v, i) => ({ ...v, isDefault: i === index })));
  }

  function validate(): string | null {
    const f = form;
    if (f.name.trim().length < 2) return "Product name is required (at least 2 characters).";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(f.slug.trim())) return "Slug must use lowercase letters, numbers and single hyphens only.";
    if (f.sku.trim().length < 2) return "Product SKU is required.";
    if (!f.categoryId) return "Choose a category.";
    if (f.shortDescription.trim().length < 10) return "Short description needs at least 10 characters.";
    if (f.description.trim().length < 20) return "Full description needs at least 20 characters.";
    let price = 0;
    if (!f.priceTba) {
      price = Number(f.priceRupees);
      if (f.priceRupees.trim() === "" || !Number.isFinite(price) || price < 0) {
        return "Enter a valid selling price (SP) in NPR (0 or more), or switch on “Price TBA”.";
      }
      if (f.compareAtPriceRupees.trim() !== "") {
        const c = Number(f.compareAtPriceRupees);
        if (!Number.isFinite(c) || c < 0) return "Compare-at price must be a valid positive number, or left blank.";
      }
    }
    if (f.costRupees.trim() !== "") {
      const cp = Number(f.costRupees);
      if (!Number.isFinite(cp) || cp < 0) return "Cost price (CP) must be a valid number, 0 or more — or left blank.";
    }

    const specRows = f.specs.filter((s) => s.key.trim() || s.value.trim());
    if (specRows.some((s) => !s.key.trim() || !s.value.trim())) {
      return "Every specification row needs both a label and a value — or remove the empty row.";
    }

    const validImages = f.images.filter((i) => i.url.trim());
    if (validImages.length === 0) return "Add at least one product image (paste a URL or upload a file).";

    if (f.variants.length === 0) return "Add at least one variant or option.";
    const seenSkus = new Set<string>();
    for (let i = 0; i < f.variants.length; i++) {
      const v = f.variants[i];
      if (!v.label.trim()) return `Variant ${i + 1}: option label is required (e.g. “Matte Vinyl” or “Washed Black / M”).`;
      if (v.sku.trim().length < 2) return `Variant ${i + 1}: SKU is required.`;
      if (v.sku.trim() === f.sku.trim()) return `Variant ${i + 1}: SKU must differ from the main product SKU.`;
      if (seenSkus.has(v.sku.trim().toUpperCase())) return `Variant SKUs must be unique — “${v.sku.trim()}” is repeated.`;
      seenSkus.add(v.sku.trim().toUpperCase());
      const delta = Number(v.priceDeltaRupees || 0);
      if (!f.priceTba && price + delta < 0) {
        return `Variant ${i + 1}: price difference cannot make the selling price negative (${v.label || "option"} would be below Rs. 0).`;
      }
      if (!Number.isFinite(delta)) return `Variant ${i + 1}: price difference must be a number (it may be negative, e.g. for a smaller size).`;
      if (v.costRupees.trim() !== "") {
        const cp = Number(v.costRupees);
        if (!Number.isFinite(cp) || cp < 0) return `Variant ${i + 1}: cost price (CP) must be a valid number, 0 or more — or left blank.`;
      }
      if (parseStockCount(v.stock) === null) {
        return `Variant ${i + 1} needs a whole stock count from 0 to ${MAX_STOCK_QUANTITY.toLocaleString("en-IN")}.`;
      }
      if (parseStockCount(v.lowStockThreshold, MAX_LOW_STOCK_THRESHOLD) === null) {
        return `Variant ${i + 1} needs a whole alert level from 0 to ${MAX_LOW_STOCK_THRESHOLD.toLocaleString("en-IN")}.`;
      }
    }

    return null;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setError(null);
    const v = validate();
    if (v) {
      fail(v);
      return;
    }

    const f = form;
    const payload = {
      name: f.name.trim(),
      slug: f.slug.trim(),
      sku: f.sku.trim(),
      categoryId: f.categoryId,
      shortDescription: f.shortDescription.trim(),
      description: f.description.trim(),
      priceTba: f.priceTba,
      priceRupees: f.priceTba || f.priceRupees.trim() === "" ? null : Number(f.priceRupees),
      costRupees: f.costRupees.trim() === "" ? null : Number(f.costRupees),
      compareAtPriceRupees: f.priceTba || f.compareAtPriceRupees.trim() === "" ? null : Number(f.compareAtPriceRupees),
      status: f.status,
      isFeatured: f.isFeatured,
      isBestSeller: f.isBestSeller,
      isNew: f.isNew,
      specs: f.specs
        .filter((s) => s.key.trim() || s.value.trim())
        .map((s) => ({ key: s.key.trim(), value: s.value.trim() })),
      shippingInfo: f.shippingInfo.trim() || null,
      careInfo: f.careInfo.trim() || null,
      images: f.images
        .filter((i) => i.url.trim())
        .map((i) => ({ url: i.url.trim(), alt: i.alt.trim() || null })),
      variants: f.variants.map((variant) => {
        const original = variant.id ? originalVariants.find((item) => item.id === variant.id) : undefined;
        const stock = Number(variant.stock);
        const threshold = Number(variant.lowStockThreshold);
        return {
          ...(variant.id ? { id: variant.id } : {}),
          label: variant.label.trim(),
          sku: variant.sku.trim(),
          option1: variant.option1.trim() || null,
          option2: variant.option2.trim() || null,
          priceDeltaRupees: Number(variant.priceDeltaRupees || 0),
          costRupees: variant.costRupees.trim() === "" ? null : Number(variant.costRupees),
          stock: original && stock === Number(original.stock) ? undefined : stock,
          lowStockThreshold: original && threshold === Number(original.lowStockThreshold) ? undefined : threshold,
          isDefault: variant.isDefault
        };
      })
    };

    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/products/${f.id}` : "/api/products", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        fail(data.error || "Could not save product. Check the fields and try again.");
        setSaving(false);
        return;
      }
      // Reload the list from the completed write in one navigation. A push
      // followed by a refresh can leave the old form stuck on "Saving…".
      window.location.replace("/admin/products");
    } catch {
      fail("Connection interrupted. Check the product list before trying again.");
      setSaving(false);
    }
  }

  const savingLabel = saving ? "Saving…" : isEdit ? "Save changes" : "Create product";

  return (
    <div ref={topRef} className="scroll-mt-24">
      {/* header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ash transition-colors hover:text-acid"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to products
          </Link>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-acid">
            Catalogue / {isEdit ? `Editing ${initial.sku || "product"}` : "New product"}
          </p>
          <h1 className="mt-2 font-display text-[clamp(2.6rem,5vw,4.6rem)] uppercase leading-[0.86] text-bone">
            {isEdit ? "Edit product." : "Add product."}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/admin/products" className="btn-outline !py-3.5 !text-[14px]">
            Cancel
          </Link>
          <button type="submit" form="product-form" disabled={saving} className="btn-acid !py-3.5 !text-[14px]">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {savingLabel}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 border border-[#ff8f7a]/50 bg-[#ff8f7a]/10 px-4 py-3.5 text-sm leading-relaxed text-bone"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8f7a]" />
          <span>{error}</span>
        </div>
      )}

      <form id="product-form" onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        {/* 01 Basics */}
        <SectionCard step="01" title="The basics" hint="Names, pricing and copy shown on the product page. All prices are entered in Nepalese Rupees (NPR) and stored as integer paisa.">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="pf-name" required>
                Product name
              </Label>
              <input
                id="pf-name"
                type="text"
                value={form.name}
                onChange={(e) => {
                  const value = e.target.value;
                  setForm((f) => ({
                    ...f,
                    name: value,
                    slug: !slugTouched && !isEdit ? slugify(value) : f.slug
                  }));
                }}
                placeholder="e.g. Third Eye"
                className="field"
              />
            </div>
            <div>
              <Label htmlFor="pf-slug" required>
                URL slug
              </Label>
              <input
                id="pf-slug"
                type="text"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  patch({ slug: e.target.value.toLowerCase().replace(/\s+/g, "-") });
                }}
                placeholder="third-eye"
                className="field font-mono !text-[13px]"
              />
              <p className="mt-1.5 font-mono text-[10px] text-ash/65">
                Public URL: /product/{form.slug || "your-slug"}
              </p>
            </div>
            <div>
              <Label htmlFor="pf-sku" required>
                Product SKU
              </Label>
              <input
                id="pf-sku"
                type="text"
                value={form.sku}
                onChange={(e) => patch({ sku: e.target.value.toUpperCase() })}
                placeholder="SN-STK-007"
                className="field font-mono !text-[13px]"
              />
            </div>
            <div>
              <Label htmlFor="pf-category" required>
                Category
              </Label>
              <select
                id="pf-category"
                value={form.categoryId}
                onChange={(e) => patch({ categoryId: e.target.value })}
                className="field"
              >
                <option value="">Select category…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="pf-price" required={!form.priceTba}>
                Selling price (SP) — NPR per piece
              </Label>
              <input
                id="pf-price"
                type="number"
                min={0}
                step="0.01"
                value={form.priceRupees}
                disabled={form.priceTba}
                onChange={(e) => patch({ priceRupees: e.target.value })}
                placeholder={form.priceTba ? "To be announced" : "249"}
                className="field font-mono !text-[13px] disabled:cursor-not-allowed disabled:opacity-45"
              />
              <p className="mt-1.5 font-mono text-[10px] text-ash/65">
                {form.priceTba
                  ? "Disabled while “Price TBA” is on — the store shows “Price TBA” and blocks orders."
                  : "Shown to customers. Enter 0 for a free product or giveaway."}
              </p>
            </div>
            <div>
              <Label htmlFor="pf-cost">Cost price (CP) — NPR per piece</Label>
              <input
                id="pf-cost"
                type="number"
                min={0}
                step="0.01"
                value={form.costRupees}
                onChange={(e) => patch({ costRupees: e.target.value })}
                placeholder="Optional — e.g. 100"
                className="field font-mono !text-[13px]"
              />
              <p className="mt-1.5 font-mono text-[10px] text-ash/65">
                Admin only — never shown in the store. Leave blank if not set yet.
              </p>
            </div>
            <div>
              <Label htmlFor="pf-compare">Compare-at price (NPR)</Label>
              <input
                id="pf-compare"
                type="number"
                min={0}
                step="0.01"
                value={form.compareAtPriceRupees}
                disabled={form.priceTba}
                onChange={(e) => patch({ compareAtPriceRupees: e.target.value })}
                placeholder="Optional — shows a struck-through price"
                className="field font-mono !text-[13px] disabled:cursor-not-allowed disabled:opacity-45"
              />
            </div>
            <div className="sm:col-span-2">
              <Toggle
                checked={form.priceTba}
                onChange={(v) => patch({ priceTba: v })}
                label="Price TBA (to be announced)"
                hint="Use for products whose selling price isn't final yet (e.g. merch, murals, band posters, the 12-piece sticker sheet). The product stays visible with a “Price TBA” label, can't be added to a bag or checked out, and offers an “Ask about this piece” contact button instead. Turn this off and enter a selling price to start selling."
              />
            </div>
            <div>
              <Label htmlFor="pf-status">Status</Label>
              <select
                id="pf-status"
                value={form.status}
                onChange={(e) => patch({ status: e.target.value as ProductFormInitial["status"] })}
                className="field"
              >
                <option value="ACTIVE">Active — visible in the store</option>
                <option value="DRAFT">Draft — hidden from customers</option>
                <option value="ARCHIVED">Archived — hidden &amp; retired</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="pf-short" required>
                Short description
              </Label>
              <textarea
                id="pf-short"
                rows={2}
                value={form.shortDescription}
                onChange={(e) => patch({ shortDescription: e.target.value })}
                placeholder="One or two punchy lines shown under the product title and in search."
                className="field resize-y"
                maxLength={240}
              />
              <p className="mt-1.5 font-mono text-[10px] text-ash/65">{form.shortDescription.length}/240 characters</p>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="pf-desc" required>
                Full description
              </Label>
              <textarea
                id="pf-desc"
                rows={8}
                value={form.description}
                onChange={(e) => patch({ description: e.target.value })}
                placeholder="Tell the story, materials and details. Leave a blank line between paragraphs."
                className="field resize-y leading-relaxed"
              />
              <p className="mt-1.5 font-mono text-[10px] text-ash/65">
                Separate paragraphs with a blank line. Shown in the “Made with intent” section on the product page.
              </p>
            </div>
            <div>
              <Label htmlFor="pf-ship">Shipping &amp; dispatch info</Label>
              <textarea
                id="pf-ship"
                rows={4}
                value={form.shippingInfo}
                onChange={(e) => patch({ shippingInfo: e.target.value })}
                placeholder="e.g. Dispatched from Kathmandu within 2–4 working days…"
                className="field resize-y"
              />
            </div>
            <div>
              <Label htmlFor="pf-care">Care instructions</Label>
              <textarea
                id="pf-care"
                rows={4}
                value={form.careInfo}
                onChange={(e) => patch({ careInfo: e.target.value })}
                placeholder="Optional — washing instructions, material care, etc."
                className="field resize-y"
              />
            </div>
          </div>
        </SectionCard>

        {/* 02 Merchandising flags */}
        <SectionCard step="02" title="Merchandising" hint="These toggles control badges, homepage placement and featured sorting. Every product is physical and stock-tracked per variant.">
          <div className="grid gap-3 sm:grid-cols-3">
            <Toggle checked={form.isFeatured} onChange={(v) => patch({ isFeatured: v })} label="Featured product" hint="Eligible for the homepage “Fresh off the press” grid and featured sorting." />
            <Toggle checked={form.isBestSeller} onChange={(v) => patch({ isBestSeller: v })} label="Best seller" hint="Shows a Best Seller badge. Only mark this if it's genuinely earned." />
            <Toggle checked={form.isNew} onChange={(v) => patch({ isNew: v })} label="New drop" hint="Shows a New badge on cards and enables the “New drops” filter." />
          </div>
        </SectionCard>

        {/* 03 Images */}
        <SectionCard
          step="03"
          title="Images"
          hint="First image is the main product photo; the second image appears on hover and in the gallery. Upload files (JPG, PNG, WebP, AVIF, GIF — max 5 MB) or paste a URL. Reorder with the arrows."
        >
          <div className="space-y-4">
            {form.images.map((img, i) => (
              <div key={i} className="border border-line bg-ink/40 p-3.5">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="relative h-[104px] w-20 shrink-0 overflow-hidden border border-line bg-ink">
                    {img.url ? (
                      <ArtImage src={img.url} alt="" fill sizes="80px" className="object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center font-mono text-[9px] uppercase text-ash/50">
                        No image
                      </span>
                    )}
                    <span className="absolute left-1 top-1 bg-ink/85 px-1.5 py-0.5 font-mono text-[8px] font-bold text-acid">
                      {String(i + 1).padStart(2, "0")}
                      {i === 0 ? " · Main" : ""}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 space-y-3">
                    <div>
                      <Label htmlFor={`pf-img-url-${i}`}>Image URL</Label>
                      <input
                        id={`pf-img-url-${i}`}
                        type="text"
                        value={img.url}
                        onChange={(e) => updateImage(i, { url: e.target.value })}
                        placeholder="/art/products/my-product-1.svg or upload →"
                        className="field !py-2.5 font-mono !text-[12px]"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`pf-img-alt-${i}`}>Alt text (for accessibility &amp; SEO)</Label>
                      <input
                        id={`pf-img-alt-${i}`}
                        type="text"
                        value={img.alt}
                        onChange={(e) => updateImage(i, { alt: e.target.value })}
                        placeholder="Describe the image, e.g. Third Eye sticker — main view"
                        className="field !py-2.5 !text-[13px]"
                      />
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-start gap-1.5 sm:flex-col">
                    <input
                      id={`pf-upload-img-${i}`}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (file) void uploadFile(file, i);
                      }}
                    />
                    <label
                      htmlFor={`pf-upload-img-${i}`}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-line px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-bone/80 transition-colors hover:border-acid hover:text-acid"
                    >
                      {uploading === `img-${i}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                      {uploading === `img-${i}` ? "…" : "Upload"}
                    </label>
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0} aria-label="Move image up" className="flex h-9 w-9 items-center justify-center border border-line text-bone/75 hover:border-acid hover:text-acid disabled:opacity-30">
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => moveImage(i, 1)} disabled={i === form.images.length - 1} aria-label="Move image down" className="flex h-9 w-9 items-center justify-center border border-line text-bone/75 hover:border-acid hover:text-acid disabled:opacity-30">
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => removeImage(i)} aria-label="Remove image" className="flex h-9 w-9 items-center justify-center border border-line text-ash hover:border-[#ff8f7a]/60 hover:text-[#ff8f7a]">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={addImage} className="btn-outline !py-3 !text-[12px]">
                <ImagePlus className="h-4 w-4" /> Add image URL
              </button>
              <input
                id="pf-upload-new"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void uploadFile(file);
                }}
              />
              <label htmlFor="pf-upload-new" className="btn-outline cursor-pointer !py-3 !text-[12px]">
                {uploading === "img-new" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {uploading === "img-new" ? "Uploading…" : "Upload image"}
              </label>
            </div>
            <p className="font-mono text-[10px] leading-relaxed text-ash/65">
              Tip: the built-in sample artwork lives under <span className="text-bone/75">/art/products/</span>,{" "}
              <span className="text-bone/75">/art/wallpapers/</span> and <span className="text-bone/75">/art/band-posters/</span>.
              Uploads go to <span className="text-bone/75">/uploads/</span> (or Cloudinary when configured).
            </p>
          </div>
        </SectionCard>

        {/* 04 Specs */}
        <SectionCard
          step="04"
          title="Specifications"
          hint="Label / value rows shown in the product's spec sheet — e.g. Dimensions, Material, Finish, Pin type, Paper, Installation."
        >
          <div className="space-y-3">
            {form.specs.map((s, i) => (
              <div key={i} className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={s.key}
                  onChange={(e) => setSpecs(form.specs.map((row, idx) => (idx === i ? { ...row, key: e.target.value } : row)))}
                  placeholder="Label (e.g. Dimensions)"
                  aria-label={`Specification ${i + 1} label`}
                  className="field !py-2.5 sm:w-[32%] !text-[13px]"
                />
                <input
                  type="text"
                  value={s.value}
                  onChange={(e) => setSpecs(form.specs.map((row, idx) => (idx === i ? { ...row, value: e.target.value } : row)))}
                  placeholder="Value (e.g. 8 × 8 cm die-cut vinyl)"
                  aria-label={`Specification ${i + 1} value`}
                  className="field !py-2.5 flex-1 !text-[13px]"
                />
                <button
                  type="button"
                  onClick={() => setSpecs(form.specs.filter((_, idx) => idx !== i))}
                  aria-label={`Remove specification ${i + 1}`}
                  className="flex h-[42px] w-[42px] shrink-0 items-center justify-center border border-line text-ash transition-colors hover:border-[#ff8f7a]/60 hover:text-[#ff8f7a]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {form.specs.length === 0 && (
              <p className="border border-dashed border-line px-4 py-4 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-ash/60">
                No specifications yet — add dimensions, materials, finish, etc.
              </p>
            )}
            <button type="button" onClick={() => setSpecs([...form.specs, { key: "", value: "" }])} className="btn-outline !py-2.5 !text-[12px]">
              <Plus className="h-4 w-4" /> Add specification
            </button>
          </div>
        </SectionCard>

        {/* 05 Variants & stock */}
        <SectionCard
          step="05"
          title="Options, variants & stock"
          hint="Each variant is a selectable option customers can add to the bag. The label is what they see (e.g. “Washed Black / M” or “Holographic”). Option 1 & Option 2 power colour/size grouping on merch. Every variant tracks its own stock."
        >
          <div className="space-y-4">
            {form.variants.map((v, i) => (
              <div key={v.id ?? `new-${i}`} className="border border-line bg-ink/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 pb-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-bone/80">
                    <input
                      type="radio"
                      name="default-variant"
                      checked={v.isDefault}
                      onChange={() => setDefaultVariant(i)}
                      className="h-3.5 w-3.5 accent-[#B7FF45]"
                    />
                    Default option {v.isDefault && <span className="text-acid">· pre-selected</span>}
                  </label>
                  <button
                    type="button"
                    onClick={() => removeVariant(i)}
                    disabled={form.variants.length <= 1}
                    className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ash transition-colors hover:text-[#ff8f7a] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove variant
                  </button>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <Label htmlFor={`v-label-${i}`} required>
                      Option label
                    </Label>
                    <input id={`v-label-${i}`} type="text" value={v.label} onChange={(e) => updateVariant(i, { label: e.target.value })} placeholder="e.g. Washed Black / M" className="field !py-2.5 !text-[13px]" />
                  </div>
                  <div>
                    <Label htmlFor={`v-sku-${i}`} required>
                      Variant SKU
                    </Label>
                    <input id={`v-sku-${i}`} type="text" value={v.sku} onChange={(e) => updateVariant(i, { sku: e.target.value.toUpperCase() })} placeholder="SN-MRC-001-BLK-M" className="field !py-2.5 font-mono !text-[12px]" />
                  </div>
                  <div>
                    <Label htmlFor={`v-delta-${i}`}>Price difference (NPR)</Label>
                    <input id={`v-delta-${i}`} type="number" step="0.01" disabled={form.priceTba} value={form.priceTba ? "" : v.priceDeltaRupees} onChange={(e) => updateVariant(i, { priceDeltaRupees: e.target.value })} placeholder="0" className="field !py-2.5 font-mono !text-[13px] disabled:cursor-not-allowed disabled:opacity-45" />
                    <p className="mt-1 font-mono text-[9px] text-ash/60">
                      {form.priceTba
                        ? "Saved for later — applied once a selling price is set."
                        : "Added to the SP above. May be negative (e.g. −100 for a smaller badge). Use 0 for no change."}
                    </p>
                  </div>
                  <div>
                    <Label htmlFor={`v-cost-${i}`}>Cost price override (CP) — NPR per piece</Label>
                    <input id={`v-cost-${i}`} type="number" min={0} step="0.01" value={v.costRupees} onChange={(e) => updateVariant(i, { costRupees: e.target.value })} placeholder="Blank = use product CP" className="field !py-2.5 font-mono !text-[13px]" />
                    <p className="mt-1 font-mono text-[9px] text-ash/60">Admin only. Use when options cost different amounts (e.g. 58 mm vs 32 mm badges).</p>
                  </div>
                  <div>
                    <Label htmlFor={`v-opt1-${i}`}>Option 1 (optional)</Label>
                    <input id={`v-opt1-${i}`} type="text" value={v.option1} onChange={(e) => updateVariant(i, { option1: e.target.value })} placeholder="Colour / Finish / Size" className="field !py-2.5 !text-[13px]" />
                  </div>
                  <div>
                    <Label htmlFor={`v-opt2-${i}`}>Option 2 (optional)</Label>
                    <input id={`v-opt2-${i}`} type="text" value={v.option2} onChange={(e) => updateVariant(i, { option2: e.target.value })} placeholder="Size (e.g. M, L, XL)" className="field !py-2.5 !text-[13px]" />
                  </div>
                  <div>
                    <Label htmlFor={`v-stock-${i}`}>Stock quantity</Label>
                    <input id={`v-stock-${i}`} type="number" min={0} max={MAX_STOCK_QUANTITY} step={1} inputMode="numeric" required value={v.stock} onChange={(e) => updateVariant(i, { stock: e.target.value })} className="field !py-2.5 font-mono !text-[13px]" />
                  </div>
                  <div>
                    <Label htmlFor={`v-thr-${i}`}>Low-stock alert at</Label>
                    <input id={`v-thr-${i}`} type="number" min={0} max={MAX_LOW_STOCK_THRESHOLD} step={1} inputMode="numeric" required value={v.lowStockThreshold} onChange={(e) => updateVariant(i, { lowStockThreshold: e.target.value })} className="field !py-2.5 font-mono !text-[13px]" />
                  </div>
                </div>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={addVariant} className="btn-outline !py-3 !text-[12px]">
                <Plus className="h-4 w-4" /> Add variant / option
              </button>
            </div>
          </div>
        </SectionCard>

        {/* bottom actions */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line pt-5">
          <Link href="/admin/products" className="btn-outline !py-3.5 !text-[14px]">
            Cancel
          </Link>
          <button type="submit" disabled={saving} className="btn-acid !py-3.5 !text-[14px]">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {savingLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
