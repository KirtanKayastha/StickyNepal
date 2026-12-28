"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X, ZoomIn, ZoomOut } from "lucide-react";
import { clsx } from "clsx";
import { ArtImage } from "../art-image";

export function ProductGallery({
  images,
  name,
  aspectClass = "aspect-[4/5]",
  badges = [],
  fit = "cover"
}: {
  images: { url: string; alt?: string | null }[];
  name: string;
  aspectClass?: string;
  badges?: string[];
  fit?: "cover" | "contain";
}) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [lightbox, setLightbox] = useState(false);
  const count = images.length;
  const current = images[active] ?? images[0];

  useEffect(() => {
    setActive(0);
    setZoomed(false);
  }, [name]);

  const next = useCallback(() => setActive((i) => (i + 1) % Math.max(count, 1)), [count]);
  const prev = useCallback(() => setActive((i) => (i - 1 + Math.max(count, 1)) % Math.max(count, 1)), [count]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightbox, next, prev]);

  if (!current) return null;
  const isZoomed = zoomed || hovering;

  return (
    <div>
      {/* main image */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`Open fullscreen preview of ${name}`}
        onClick={() => setLightbox(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setLightbox(true);
          }
        }}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => {
          setHovering(false);
          setOrigin({ x: 50, y: 50 });
        }}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin({
            x: ((e.clientX - r.left) / r.width) * 100,
            y: ((e.clientY - r.top) / r.height) * 100
          });
        }}
        className={clsx(
          "group relative w-full cursor-zoom-in overflow-hidden border border-line bg-[#0E0E0E]",
          aspectClass
        )}
      >
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{ transformOrigin: `${origin.x}% ${origin.y}%`, transform: isZoomed ? "scale(1.85)" : "scale(1)" }}
        >
          <ArtImage
            src={current.url}
            alt={current.alt || name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 58vw"
            className={fit === "contain" ? "object-contain" : "object-cover"}
          />
        </div>

        {/* corner marks */}
        <span className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-bone/35" />
        <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-bone/35" />

        {/* labels */}
        <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-col gap-2">
          {badges.map((b) => (
            <span
              key={b}
              className={clsx(
                "px-2 py-1 font-mono text-[8px] font-bold uppercase leading-none tracking-[0.18em]",
                b === "New" ? "bg-acid text-ink" : "bg-bone text-ink"
              )}
            >
              {b}
            </span>
          ))}
        </div>

        {/* controls */}
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
          <button
            type="button"
            aria-label={zoomed ? "Turn off zoom" : "Zoom in on image"}
            aria-pressed={zoomed}
            onClick={(e) => {
              e.stopPropagation();
              setZoomed((z) => !z);
            }}
            className={clsx(
              "flex h-10 w-10 items-center justify-center border backdrop-blur transition-colors",
              zoomed
                ? "border-acid bg-acid text-ink"
                : "border-bone/25 bg-ink/70 text-bone hover:border-acid hover:text-acid"
            )}
          >
            {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
          </button>
          <button
            type="button"
            aria-label="Open fullscreen preview"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox(true);
            }}
            className="flex h-10 w-10 items-center justify-center border border-bone/25 bg-ink/70 text-bone backdrop-blur transition-colors hover:border-acid hover:text-acid"
          >
            <Expand className="h-4 w-4" />
          </button>
        </div>

        <div className="pointer-events-none absolute bottom-4 right-4 z-10 hidden items-center gap-2 bg-ink/70 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-bone/80 backdrop-blur sm:flex">
          <ZoomIn className="h-3 w-3 text-acid" /> Hover to zoom · Click for fullscreen
        </div>
        <div className="pointer-events-none absolute bottom-4 left-4 z-10 bg-ink/70 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-bone/80 backdrop-blur">
          {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </div>
      </div>

      {/* thumbnails */}
      {count > 1 && (
        <div className="mt-3 flex items-center gap-3">
          {images.map((img, i) => (
            <button
              key={`${img.url}-${i}`}
              type="button"
              onClick={() => {
                setActive(i);
                setZoomed(false);
              }}
              aria-label={`View image ${i + 1} of ${name}`}
              aria-pressed={active === i}
              className={clsx(
                "group relative h-20 w-20 shrink-0 overflow-hidden border-2 bg-[#0E0E0E] transition-all duration-300 sm:h-[96px] sm:w-[96px]",
                active === i ? "border-acid" : "border-line opacity-65 hover:opacity-100"
              )}
            >
              <ArtImage src={img.url} alt="" fill sizes="96px" className="object-cover" />
              <span className="absolute bottom-1 left-1.5 font-mono text-[8px] text-bone/80">
                {String(i + 1).padStart(2, "0")}
              </span>
            </button>
          ))}
          <p className="ml-2 hidden font-mono text-[9px] uppercase leading-relaxed tracking-[0.16em] text-ash sm:block">
            {active === 0 ? "Front / main view" : "Alternate / detail view"}
            <br />
            <span className="text-bone/45">Tap thumbnails to switch</span>
          </p>
        </div>
      )}

      {/* fullscreen lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[160] flex flex-col bg-black/96"
            role="dialog"
            aria-modal="true"
            aria-label={`${name} fullscreen image viewer`}
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4 sm:px-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bone">
                {name} <span className="ml-2 text-acid">{String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={current.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden border border-line px-3 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-bone/75 transition-colors hover:border-acid hover:text-acid sm:inline-flex"
                >
                  Open original ↗
                </a>
                <button
                  type="button"
                  onClick={() => setLightbox(false)}
                  aria-label="Close fullscreen preview"
                  className="flex h-10 w-10 items-center justify-center border border-line text-bone transition-colors hover:border-acid hover:text-acid"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex flex-1 items-center justify-center px-4 py-6 sm:px-16" onClick={() => setLightbox(false)}>
              {count > 1 && (
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={(e) => {
                    e.stopPropagation();
                    prev();
                  }}
                  className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-bone/25 bg-ink/70 text-bone backdrop-blur transition-colors hover:border-acid hover:text-acid sm:left-6"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}
              <motion.div
                key={current.url}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="relative h-full max-h-[78vh] w-full max-w-5xl"
                onClick={(e) => e.stopPropagation()}
              >
                <ArtImage
                  src={current.url}
                  alt={current.alt || name}
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              </motion.div>
              {count > 1 && (
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={(e) => {
                    e.stopPropagation();
                    next();
                  }}
                  className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-bone/25 bg-ink/70 text-bone backdrop-blur transition-colors hover:border-acid hover:text-acid sm:right-6"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            {count > 1 && (
              <div className="flex shrink-0 items-center justify-center gap-3 border-t border-line px-4 py-4">
                {images.map((img, i) => (
                  <button
                    key={`lb-${img.url}-${i}`}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`View image ${i + 1}`}
                    className={clsx(
                      "relative h-14 w-14 overflow-hidden border-2 transition-colors",
                      active === i ? "border-acid" : "border-line opacity-60 hover:opacity-100"
                    )}
                  >
                    <ArtImage src={img.url} alt="" fill sizes="56px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
