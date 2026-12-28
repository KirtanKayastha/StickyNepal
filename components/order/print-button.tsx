"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-outline !py-3.5 !text-[14px] print:hidden">
      <Printer className="h-4 w-4" /> Print receipt
    </button>
  );
}
