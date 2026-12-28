"use client";

import { useEffect } from "react";
import type { SearchProductDTO } from "@/lib/types";

export function RecentlyViewedTracker({ item }: { item: SearchProductDTO }) {
  useEffect(() => {
    try {
      const raw = localStorage.getItem("sn_recent");
      const existing = raw ? (JSON.parse(raw) as SearchProductDTO[]) : [];
      const list = Array.isArray(existing) ? existing.filter((p) => p.id !== item.id) : [];
      const next = [item, ...list].slice(0, 6);
      localStorage.setItem("sn_recent", JSON.stringify(next));
    } catch {
      /* localStorage may be unavailable in private mode — harmless */
    }
  }, [item]);

  return null;
}
