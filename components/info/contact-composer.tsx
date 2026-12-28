"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, Mail } from "lucide-react";
import { clsx } from "clsx";

const TOPICS = ["Order help", "Wholesale / stockist", "Custom stickers", "Custom commission", "Collaboration", "Something else"];

export function ContactComposer() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [opened, setOpened] = useState(false);

  // Pre-fill from links such as /contact?topic=Something%20else&subject=Price%20enquiry...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qTopic = params.get("topic");
    const qSubject = params.get("subject");
    if (qTopic && TOPICS.includes(qTopic)) setTopic(qTopic);
    if (qSubject) setMessage((prev) => (prev ? prev : qSubject.startsWith("Hi StickyNepal,") ? qSubject : `I’d like to ask about ${qSubject}.`));
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = "Tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = "Enter a valid email address.";
    if (message.trim().length < 10) errs.message = "Give us a little more detail (at least 10 characters).";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const subject = `[${topic}] — ${name.trim()}`;
    const greeting = message.trim().startsWith("Hi StickyNepal,") ? "" : "Hi StickyNepal,\n\n";
    const body = `${greeting}${message.trim()}\n\n—\n${name.trim()}\n${email.trim()}\nTopic: ${topic}`;
    const href = `mailto:hello@stickynepal.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
    window.location.href = href;
  }

  return (
    <form id="write" onSubmit={onSubmit} noValidate className="border border-line bg-coal p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-acid">Message composer</p>
          <h2 className="mt-1 font-display text-[28px] uppercase leading-none text-bone">Write to us</h2>
        </div>
        <Mail className="h-5 w-5 text-ash" />
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="field-label">
            Your name <span className="text-acid">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((p) => ({ ...p, name: "" }));
            }}
            placeholder="Name"
            className={clsx("field", errors.name && "!border-[#ff8f7a]")}
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="contact-email" className="field-label">
            Your email <span className="text-acid">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: "" }));
            }}
            placeholder="you@example.com"
            className={clsx("field", errors.email && "!border-[#ff8f7a]")}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-topic" className="field-label">
            What&apos;s it about?
          </label>
          <select
            id="contact-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="field appearance-none"
          >
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className="field-label">
            Message <span className="text-acid">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={5}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errors.message) setErrors((p) => ({ ...p, message: "" }));
            }}
            placeholder={
              topic === "Order help"
                ? "Include your order number (SN-…) and what you need help with…"
                : "Tell us what you have in mind, quantities, timelines…"
            }
            className={clsx("field resize-y", errors.message && "!border-[#ff8f7a]")}
            aria-invalid={Boolean(errors.message)}
          />
          {errors.message && <p className="field-error">{errors.message}</p>}
        </div>
      </div>

      <button type="submit" className="btn-acid mt-6 w-full sm:w-auto">
        Open in email app <ArrowUpRight className="h-4 w-4" />
      </button>
      <p className="mt-3 text-[12px] leading-relaxed text-ash">
        This composer doesn&apos;t send anything through the website — it opens your email app with the subject and
        message pre-filled, addressed to <span className="font-mono text-bone/85">hello@stickynepal.com</span>. Prefer
        to write directly? Just email us.
      </p>

      {opened && (
        <p className="mt-4 flex items-start gap-2.5 border border-acid/40 bg-acid/[0.06] px-4 py-3 text-[13px] leading-relaxed text-bone/85" role="status">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-acid" />
          Your email app should be opening now. If nothing happened, copy your message and send it to
          hello@stickynepal.com — and check that a default mail app is set up on this device.
        </p>
      )}
    </form>
  );
}
