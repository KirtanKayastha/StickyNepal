"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { Logo, LogoMark } from "@/components/logo";

export function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Login failed. Check your credentials and try again.");
        setLoading(false);
        return;
      }
      window.location.assign("/admin");
    } catch {
      setError("Network error. Check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-ink lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden border-r border-line bg-[#0D0912] p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -left-24 top-1/4 h-[440px] w-[440px] rounded-full bg-violet/30 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-20 -right-10 h-[360px] w-[360px] rounded-full border border-violet/30" />
        <div className="pointer-events-none absolute -bottom-4 right-12 h-[250px] w-[250px] rounded-full border border-dashed border-lilac/25" />

        <Link href="/" className="relative z-10 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-bone/70 transition-colors hover:text-acid">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to storefront
        </Link>

        <div className="relative z-10">
          <div className="flex items-center gap-5">
            <LogoMark size={96} />
            <Logo />
          </div>
          <p className="mt-10 font-mono text-[10px] uppercase tracking-[0.24em] text-acid">Staff access only / Authorised personnel</p>
          <h1 className="mt-4 font-display text-[clamp(4.2rem,7.5vw,8rem)] uppercase leading-[0.82] text-bone">
            Staff
            <br />
            <span className="text-outline">only.</span>
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ash">
            This is the back office for StickyNepal — products, categories, inventory and orders. Customers don&apos;t
            need an account to shop or track an order.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-4 border-t border-line pt-5 font-mono text-[9px] uppercase tracking-[0.18em] text-ash">
          <span>Independent art · Kathmandu</span>
          <span className="text-acid">✦</span>
        </div>
      </div>

      {/* Form panel */}
      <div className="relative flex items-center justify-center overflow-hidden px-5 py-12 sm:px-10">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25 lg:hidden" />
        <div className="relative w-full max-w-md">
          <div className="mb-10 flex items-center justify-between lg:hidden">
            <Logo />
            <Link href="/" className="font-mono text-[9px] uppercase tracking-[0.16em] text-ash hover:text-acid">
              ← Store
            </Link>
          </div>

          <p className="eyebrow mb-4 flex items-center gap-2">
            <span className="h-1.5 w-6 bg-acid" /> Admin dashboard
          </p>
          <h2 className="font-display text-[clamp(2.8rem,5vw,4rem)] uppercase leading-[0.88] text-bone">
            Sign in to <span className="text-acid">manage.</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-ash">
            Use the admin credentials configured in your environment. Sessions are signed and stored in an HTTP-only
            cookie.
          </p>

          <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
            {error && (
              <div role="alert" className="flex items-start gap-2.5 border border-[#ff8f7a]/50 bg-[#ff8f7a]/10 px-4 py-3 text-[13px] leading-relaxed text-bone">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8f7a]" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="field-label">
                Admin email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@stickynepal.com"
                  className="field !pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="field-label">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
                <input
                  id="admin-password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="field !pl-10 !pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ash transition-colors hover:text-bone"
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-acid h-[52px] w-full !text-[16px]">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
                </>
              ) : (
                <>
                  Enter dashboard <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 border border-line bg-coal p-4">
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-acid">Local development</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ash">
              The seeded admin email and password come from <code className="font-mono text-bone/85">ADMIN_EMAIL</code> and{" "}
              <code className="font-mono text-bone/85">ADMIN_PASSWORD</code> in your <code className="font-mono text-bone/85">.env</code>{" "}
              file. Change them before deploying — never ship the defaults.
            </p>
          </div>

          <p className="mt-6 text-center font-mono text-[9px] uppercase tracking-[0.16em] text-ash/60">
            Not staff? <Link href="/" className="text-bone/75 underline underline-offset-4 hover:text-acid">Return to the shop</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
