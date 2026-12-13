"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { api } from "@/lib/api";
import type { Cart } from "@/lib/cart";

type CartContextValue = {
  cart: Cart | null;
  /** false until the first cart fetch for a logged-in user finishes */
  ready: boolean;
  busy: boolean;
  count: number;
  add: (productId: number, qty?: number) => Promise<void>;
  setQty: (productId: number, qty: number) => Promise<void>;
  remove: (productId: number) => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => Promise<void>;
  refresh: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setCart(await api<Cart>("/cart"));
    } catch {
      /* leave the previous cart in place */
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (status === "authed") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void refresh();
    } else if (status === "guest") {
      setCart(null);
      setReady(false);
    }
  }, [status, refresh]);

  const value = useMemo<CartContextValue>(() => {
    // Every mutation returns the full, re-priced cart from the server.
    const run = async (call: () => Promise<Cart>) => {
      setBusy(true);
      try {
        setCart(await call());
      } finally {
        setBusy(false);
      }
    };
    return {
      cart,
      ready,
      busy,
      count: cart?.item_count ?? 0,
      refresh,
      add: (productId, qty = 1) => run(() => api<Cart>("/cart/items", { method: "POST", json: { product_id: productId, qty } })),
      setQty: (productId, qty) => run(() => api<Cart>(`/cart/items/${productId}`, { method: "PATCH", json: { qty } })),
      remove: (productId) => run(() => api<Cart>(`/cart/items/${productId}`, { method: "DELETE" })),
      applyCoupon: (code) => run(() => api<Cart>("/cart/coupon", { method: "POST", json: { code } })),
      removeCoupon: () => run(() => api<Cart>("/cart/coupon", { method: "DELETE" })),
    };
  }, [cart, ready, busy, refresh]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
