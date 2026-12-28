"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useStore } from "./store-provider";

export function ToastViewport() {
  const { toasts, dismissToast } = useStore();

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-5 right-4 z-[200] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:right-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            role={t.tone === "error" ? "alert" : "status"}
            className={`pointer-events-auto flex items-start gap-3 border border-line bg-[#111111]/95 px-4 py-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.55)] backdrop-blur-md ${
              t.tone === "error"
                ? "border-l-2 border-l-[#ff8f7a]"
                : t.tone === "info"
                  ? "border-l-2 border-l-violet"
                  : "border-l-2 border-l-acid"
            }`}
          >
            {t.tone === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ff8f7a]" />
            ) : t.tone === "info" ? (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-acid" />
            )}
            <p className="flex-1 font-condensed text-[15px] font-semibold uppercase leading-snug tracking-[0.06em] text-bone">
              {t.message}
            </p>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="shrink-0 p-0.5 text-ash transition-colors hover:text-bone"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
