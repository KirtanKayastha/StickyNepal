"use client";

import { useEffect, useRef } from "react";

const FOCUSABLE = 'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])';

/** Keep Tab within a mounted overlay and return focus to its opener on close. */
export function useDialogFocus(open: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const origin = document.activeElement;
    const targets = () => Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE))
      .filter(node => node.tabIndex >= 0 && node.getClientRects().length);
    const first = dialog.querySelector<HTMLElement>("[data-initial-focus]") ?? targets()[0];
    first?.focus({ preventScroll: true });

    function handleTab(event: KeyboardEvent) {
      if (event.key !== "Tab" || event.defaultPrevented) return;
      const available = targets();
      if (!available.length) return;
      const inside = dialog?.contains(document.activeElement);
      const edge = event.shiftKey ? available[0] : available.at(-1);
      if (!inside || document.activeElement === edge) {
        event.preventDefault();
        (event.shiftKey ? available.at(-1) : available[0])?.focus();
      }
    }
    document.addEventListener("keydown", handleTab);
    return () => {
      document.removeEventListener("keydown", handleTab);
      if (origin instanceof HTMLElement && origin.isConnected) origin.focus({ preventScroll: true });
    };
  }, [open]);
  return ref;
}
