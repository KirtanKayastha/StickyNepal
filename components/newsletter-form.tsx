"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error || "Could not subscribe right now. Try again in a moment.");
        return;
      }
      setStatus("success");
      setMessage(data.message || "You're in. First dibs on the next drop.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network hiccup. Check your connection and try again.");
    }
  }

  return (
    <div className={compact ? "" : "w-full max-w-xl"}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2 sm:flex-row sm:gap-0">
        <label htmlFor={compact ? "newsletter-footer-compact" : "newsletter-footer"} className="sr-only">
          Email address
        </label>
        <input
          id={compact ? "newsletter-footer-compact" : "newsletter-footer"}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error" || status === "success") setStatus("idle");
          }}
          placeholder="YOUR@EMAIL.COM"
          className="min-w-0 flex-1 rounded-none border border-line bg-ink px-4 py-4 font-mono text-[13px] uppercase tracking-[0.12em] text-bone placeholder:text-ash/50 transition-colors focus:border-acid focus:outline-none sm:border-r-0"
          aria-describedby="newsletter-status"
          aria-invalid={status === "error"}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="btn-acid shrink-0 !px-7"
        >
          {status === "loading" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Joining
            </>
          ) : status === "success" ? (
            <>
              <Check className="h-4 w-4" /> You&apos;re in
            </>
          ) : (
            <>
              Subscribe <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
      <p
        id="newsletter-status"
        role="status"
        aria-live="polite"
        className={`mt-3 min-h-[18px] font-mono text-[11px] uppercase tracking-[0.14em] ${
          status === "error" ? "text-[#ff8f7a]" : status === "success" ? "text-acid" : "text-ash/70"
        }`}
      >
        {message || "No spam. Only drops, restocks and the occasional manifesto."}
      </p>
    </div>
  );
}
