"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, FolderKanban, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { clsx } from "clsx";

type Row = {
  id: string;
  name: string;
  slug: string;
  kicker: string | null;
  description: string | null;
  accent: string;
  sortOrder: number;
  productCount: number;
};

const EMPTY_FORM = { name: "", slug: "", kicker: "", description: "", accent: "violet", sortOrder: "0" };

export function CategoryManager({ initialCategories }: { initialCategories: Row[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialCategories);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => setRows(initialCategories), [initialCategories]);

  const sorted = useMemo(
    () => [...rows].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)),
    [rows]
  );

  function startEdit(cat: Row) {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      slug: cat.slug,
      kicker: cat.kicker ?? "",
      description: cat.description ?? "",
      accent: cat.accent,
      sortOrder: String(cat.sortOrder)
    });
    setSlugTouched(true);
    setError(null);
    setFlash(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setError(null);
  }

  function slugify(v: string) {
    return v.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setError(null);
    setFlash(null);
    const slug = form.slug.trim();
    if (form.name.trim().length < 2) return setError("Category name is required.");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return setError("Slug must contain lowercase letters, numbers and single hyphens only.");
    const sortOrder = Math.max(0, Math.floor(Number(form.sortOrder) || 0));
    setSaving(true);
    try {
      const res = await fetch(editingId ? `/api/categories/${editingId}` : "/api/categories", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          slug,
          kicker: form.kicker.trim() || null,
          description: form.description.trim() || null,
          accent: form.accent,
          sortOrder
        })
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        category?: { id: string; name: string; slug: string; kicker: string | null; description: string | null; accent: string; sortOrder: number };
      };
      if (!res.ok || !data.ok || !data.category) {
        setError(data.error || "Could not save category.");
        setSaving(false);
        return;
      }
      const saved = data.category;
      if (editingId) {
        setRows((prev) =>
          prev.map((r) => (r.id === editingId ? { ...r, ...saved, productCount: r.productCount } : r))
        );
        setFlash(`Updated “${saved.name}”.`);
      } else {
        setRows((prev) => [...prev, { ...saved, productCount: 0 }]);
        setFlash(`Added “${saved.name}”.`);
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      setSlugTouched(false);
      setSaving(false);
      router.refresh();
    } catch {
      setError("Network error. Could not save category.");
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/categories/${deleteTarget.id}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not delete category.");
        setDeleting(false);
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setFlash(`Deleted “${deleteTarget.name}”.`);
      setDeleteTarget(null);
      setDeleting(false);
      router.refresh();
    } catch {
      setError("Network error. Could not delete category.");
      setDeleting(false);
    }
  }

  return (
    <div>
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-acid">Catalogue / {rows.length} categories</p>
        <h1 className="mt-2 font-display text-[clamp(2.8rem,5.5vw,5rem)] uppercase leading-[0.86] text-bone">
          Categories<span className="text-acid">.</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ash">
          Organise the store into collections. Categories power the shop filters, footer links and category copy. A
          category can only be deleted once it has no products.
        </p>
      </div>

      {flash && (
        <div className="mt-6 flex items-center justify-between gap-3 border border-acid/40 bg-acid/[0.07] px-4 py-3 text-sm text-bone">
          <span className="flex items-center gap-2">
            <Check className="h-4 w-4 text-acid" /> {flash}
          </span>
          <button type="button" onClick={() => setFlash(null)} aria-label="Dismiss message" className="text-ash hover:text-bone">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* list */}
        <div className="lg:col-span-7">
          <div className="border border-line bg-coal">
            <div className="grid grid-cols-[1fr_auto] gap-3 border-b border-line px-5 py-3.5">
              <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-ash">Category</p>
              <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-ash">Actions</p>
            </div>
            <ul className="divide-y divide-line/70">
              {sorted.map((c) => (
                <li key={c.id} className={clsx("flex flex-wrap items-center justify-between gap-4 px-5 py-4", editingId === c.id && "bg-acid/[0.04]")}>
                  <div className="flex min-w-0 items-start gap-3.5">
                    <span
                      className={clsx(
                        "mt-1 flex h-8 w-8 shrink-0 items-center justify-center font-mono text-[10px] font-bold",
                        c.accent === "acid"
                          ? "bg-acid text-ink"
                          : c.accent === "bone"
                            ? "bg-bone text-ink"
                            : "bg-violet text-bone"
                      )}
                    >
                      {String(c.sortOrder).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="font-condensed text-[20px] font-bold uppercase leading-tight tracking-[0.05em] text-bone">
                        {c.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-ash">
                        /shop?category={c.slug} · {c.productCount} product{c.productCount === 1 ? "" : "s"}
                      </p>
                      {c.kicker && <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-lilac">{c.kicker}</p>}
                      {c.description && <p className="mt-1.5 max-w-lg text-[13px] leading-relaxed text-ash">{c.description}</p>}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(c)}
                      aria-label={`Edit ${c.name}`}
                      className="flex h-9 w-9 items-center justify-center border border-line text-bone/75 transition-colors hover:border-acid hover:text-acid"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        if (c.productCount > 0) {
                          setFlash(null);
                          setError(`“${c.name}” still has ${c.productCount} product${c.productCount === 1 ? "" : "s"}. Move or delete them before deleting the category.`);
                        } else {
                          setDeleteTarget(c);
                        }
                      }}
                      aria-label={`Delete ${c.name}`}
                      title={c.productCount > 0 ? "Move or delete its products first" : "Delete category"}
                      className={clsx(
                        "flex h-9 w-9 items-center justify-center border border-line transition-colors",
                        c.productCount > 0
                          ? "text-ash/40 hover:border-line"
                          : "text-ash hover:border-[#ff8f7a]/60 hover:text-[#ff8f7a]"
                      )}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            {rows.length === 0 && (
              <div className="px-5 py-12 text-center">
                <FolderKanban className="mx-auto h-8 w-8 text-ash/50" />
                <p className="mt-3 font-condensed text-[19px] font-bold uppercase tracking-[0.05em] text-bone">No categories yet</p>
                <p className="mt-1.5 text-sm text-ash">Add your first category using the form.</p>
              </div>
            )}
          </div>
        </div>

        {/* form */}
        <div className="lg:col-span-5">
          <div className="border border-line bg-coal lg:sticky lg:top-[96px]">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-acid">{editingId ? "Editing category" : "New category"}</p>
                <h2 className="mt-1 font-display text-[26px] uppercase leading-none text-bone">
                  {editingId ? "Edit category" : "Add category"}
                </h2>
              </div>
              {editingId && (
                <button type="button" onClick={resetForm} className="font-mono text-[9px] uppercase tracking-[0.14em] text-ash hover:text-bone">
                  Cancel edit
                </button>
              )}
            </div>
            <form onSubmit={onSubmit} noValidate className="space-y-4 p-5">
              {error && (
                <p role="alert" className="border border-[#ff8f7a]/50 bg-[#ff8f7a]/10 px-3.5 py-3 text-[13px] leading-relaxed text-bone">
                  {error}
                </p>
              )}
              <div>
                <label htmlFor="cat-name" className="field-label">
                  Name <span className="text-acid">*</span>
                </label>
                <input
                  id="cat-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    const value = e.target.value;
                    setForm((f) => ({ ...f, name: value, slug: !slugTouched ? slugify(value) : f.slug }));
                  }}
                  placeholder="e.g. Zines"
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="cat-slug" className="field-label">
                  Slug <span className="text-acid">*</span>
                </label>
                <input
                  id="cat-slug"
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm((f) => ({ ...f, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") }));
                  }}
                  placeholder="zines"
                  className="field font-mono !text-[13px]"
                />
              </div>
              <div>
                <label htmlFor="cat-kicker" className="field-label">
                  Kicker (small label)
                </label>
                <input
                  id="cat-kicker"
                  type="text"
                  value={form.kicker}
                  onChange={(e) => setForm((f) => ({ ...f, kicker: e.target.value }))}
                  placeholder="e.g. 07 / SELF-PUBLISHED"
                  className="field !text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="cat-desc" className="field-label">
                  Description
                </label>
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Shown in the shop header when customers filter by this category."
                  className="field resize-y !text-[14px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cat-accent" className="field-label">
                    Accent colour
                  </label>
                  <select
                    id="cat-accent"
                    value={form.accent}
                    onChange={(e) => setForm((f) => ({ ...f, accent: e.target.value }))}
                    className="field !text-[14px]"
                  >
                    <option value="violet">Violet</option>
                    <option value="acid">Acid green</option>
                    <option value="bone">Bone</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cat-order" className="field-label">
                    Sort order
                  </label>
                  <input
                    id="cat-order"
                    type="number"
                    min={0}
                    step={1}
                    value={form.sortOrder}
                    onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                    className="field font-mono !text-[13px]"
                  />
                </div>
              </div>
              <button type="submit" disabled={saving} className="btn-acid h-[48px] w-full !text-[14px]">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {saving ? "Saving…" : editingId ? "Save category" : "Add category"}
              </button>
              <p className="font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-ash/60">
                Slugs are used in URLs like /shop?category=your-slug. Choose carefully — existing links will break if
                you change one.
              </p>
            </form>
          </div>
        </div>
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="cat-delete-title">
          <button
            type="button"
            aria-label="Cancel delete"
            onClick={() => !deleting && setDeleteTarget(null)}
            className="absolute inset-0 h-full w-full cursor-default bg-black/80 backdrop-blur-sm"
            tabIndex={-1}
          />
          <div className="relative w-full max-w-md border border-line bg-[#111] p-6 shadow-2xl">
            <h2 id="cat-delete-title" className="font-display text-[28px] uppercase leading-[0.92] text-bone">
              Delete “{deleteTarget.name}”?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ash">
              This empty category will be permanently removed. Products and orders are not affected.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button type="button" onClick={() => setDeleteTarget(null)} disabled={deleting} className="btn-outline !py-3 !text-[13px]">
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 bg-[#ff8f7a] px-5 py-3 font-condensed text-[13px] font-bold uppercase tracking-[0.14em] text-ink hover:bg-bone disabled:opacity-50"
              >
                {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                {deleting ? "Deleting…" : "Delete category"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
