"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import { MotionConfig } from "framer-motion";
import type { CartDTO } from "@/lib/types";

type ToastTone = "success" | "error" | "info";
type Toast = { id: string; message: string; tone: ToastTone };

type AddOptions = { openDrawer?: boolean; silent?: boolean };

type StoreContextValue = {
  cart: CartDTO | null;
  cartLoading: boolean;
  cartMutating: boolean;
  refreshCart: () => Promise<void>;
  addItem: (
    productId: string,
    variantId: string | null,
    quantity?: number,
    options?: AddOptions
  ) => Promise<{ ok: boolean; error?: string }>;
  updateItem: (itemId: string, quantity: number) => Promise<boolean>;
  removeItem: (itemId: string) => Promise<boolean>;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  lowStockNotice: string | null;
  clearLowStockNotice: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  toasts: Toast[];
  notify: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: string) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartDTO | null>(null);
  const [cartLoading, setCartLoading] = useState(true);
  const [cartMutating, setCartMutating] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [lowStockNotice, setLowStockNotice] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastTone = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      const timer = setTimeout(() => dismissToast(id), 3800);
      timers.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((t) => clearTimeout(t));
      map.clear();
    };
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store", credentials: "same-origin" });
      if (!res.ok) throw new Error("cart fetch failed");
      const data = (await res.json()) as { cart?: CartDTO };
      if (data.cart) setCart(data.cart);
    } catch {
      /* non-fatal: the bag will simply appear empty until next request */
    } finally {
      setCartLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCart();
  }, [refreshCart]);

  const addItem = useCallback(
    async (productId: string, variantId: string | null, quantity = 1, options: AddOptions = {}) => {
      setCartMutating(true);
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ productId, variantId, quantity })
        });
        const data = (await res.json().catch(() => ({}))) as { cart?: CartDTO; error?: string };
        if (!res.ok || !data.cart) {
          const message = data.error || "Could not add that to your bag.";
          notify(message, "error");
          return { ok: false, error: message };
        }
        setCart(data.cart);
        setLowStockNotice(null);
        if (options.openDrawer !== false) setCartOpen(true);
        if (!options.silent) notify("Added to your bag.");
        return { ok: true };
      } catch {
        const message = "Network hiccup. Check your connection and try again.";
        notify(message, "error");
        return { ok: false, error: message };
      } finally {
        setCartMutating(false);
      }
    },
    [notify]
  );

  const updateItem = useCallback(
    async (itemId: string, quantity: number) => {
      setCartMutating(true);
      try {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ itemId, quantity })
        });
        const data = (await res.json().catch(() => ({}))) as { cart?: CartDTO; error?: string };
        if (!res.ok || !data.cart) {
          notify(data.error || "Could not update your bag.", "error");
          return false;
        }
        setCart(data.cart);
        return true;
      } catch {
        notify("Network hiccup. Could not update your bag.", "error");
        return false;
      } finally {
        setCartMutating(false);
      }
    },
    [notify]
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      setCartMutating(true);
      try {
        const res = await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, {
          method: "DELETE",
          credentials: "same-origin"
        });
        const data = (await res.json().catch(() => ({}))) as { cart?: CartDTO; error?: string };
        if (!res.ok || !data.cart) {
          notify(data.error || "Could not remove that item.", "error");
          return false;
        }
        setCart(data.cart);
        notify("Removed from your bag.", "info");
        return true;
      } catch {
        notify("Network hiccup. Could not remove that item.", "error");
        return false;
      } finally {
        setCartMutating(false);
      }
    },
    [notify]
  );

  // Lock background scroll while overlays are open.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const locked = cartOpen || searchOpen;
    if (!locked) return;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [cartOpen, searchOpen]);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      cartLoading,
      cartMutating,
      refreshCart,
      addItem,
      updateItem,
      removeItem,
      cartOpen,
      setCartOpen,
      lowStockNotice,
      clearLowStockNotice: () => setLowStockNotice(null),
      searchOpen,
      setSearchOpen,
      toasts,
      notify,
      dismissToast
    }),
    [
      cart,
      cartLoading,
      cartMutating,
      refreshCart,
      addItem,
      updateItem,
      removeItem,
      cartOpen,
      lowStockNotice,
      searchOpen,
      toasts,
      notify,
      dismissToast
    ]
  );

  return (
    <StoreContext.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </StoreContext.Provider>
  );
}
