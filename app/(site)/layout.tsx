import type { ReactNode } from "react";
import { StoreProvider } from "@/components/store-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CartDrawer } from "@/components/cart-drawer";
import { SearchOverlay } from "@/components/search-overlay";
import { ToastViewport } from "@/components/toast-viewport";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <a
        href="#main"
        className="sr-only z-[400] bg-acid px-4 py-3 font-condensed text-sm font-bold uppercase tracking-widest text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="relative">
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
      <ToastViewport />
    </StoreProvider>
  );
}
