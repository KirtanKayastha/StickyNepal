"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const MESSAGES = [
  "INDEPENDENT ART. MADE TO STICK.",
  "YOUR NEXT FAVOURITE STICKER IS HERE.",
  "STICKYNEPAL — STICK IT. WEAR IT. LIVE IT.",
  "SHIPPING ACROSS NEPAL."
];

export function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % MESSAGES.length), 3600);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative z-[55] flex h-[32px] items-center justify-between gap-3 border-b border-line bg-ink px-4 font-mono text-[9px] uppercase tracking-[0.2em] text-bone/85 sm:px-6 lg:px-8">
      <span className="hidden shrink-0 items-center gap-2 text-ash md:flex">
        <span className="inline-block h-1.5 w-1.5 bg-acid" />
        KTM, NEPAL
      </span>
      <div className="flex min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden md:flex-none">
        <span aria-hidden="true" className="text-acid">
          ✦
        </span>
        <span className="relative flex h-4 min-w-0 items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={index}
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="block whitespace-nowrap text-center"
            >
              {MESSAGES[index]}
            </motion.span>
          </AnimatePresence>
        </span>
        <span aria-hidden="true" className="text-acid">
          ✦
        </span>
      </div>
      <span className="hidden shrink-0 items-center gap-2 text-ash md:flex">
        27.7172° N / 85.3240° E
        <span className="inline-block h-1.5 w-1.5 bg-violet" />
      </span>
    </div>
  );
}
