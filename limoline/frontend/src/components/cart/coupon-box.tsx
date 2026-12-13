"use client";

import { Tag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, api } from "@/lib/api";
import type { CouponInfo } from "@/lib/cart";
import { useCart } from "./cart-provider";

export function CouponBox() {
  const { cart, busy, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [available, setAvailable] = useState<CouponInfo[]>([]);

  useEffect(() => {
    api<CouponInfo[]>("/coupons").then(setAvailable).catch(() => {});
  }, []);

  async function apply(c: string) {
    setError("");
    try {
      await applyCoupon(c);
      setCode("");
    } catch (e) {
      setError(e instanceof ApiError ? (e.fieldErrors.code ?? e.message) : "Couldn't apply that coupon");
    }
  }

  const applied = cart?.coupon;

  return (
    <div className="space-y-3">
      <h3 className="flex items-center gap-2 font-heading text-lg font-extrabold uppercase">
        <Tag className="size-5" /> Coupon
      </h3>

      {applied ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-lime px-4 py-3">
          <div className="min-w-0">
            <p className="font-extrabold">{applied.code} applied 🎉</p>
            <p className="text-xs font-medium">{applied.free_shipping ? "Free shipping" : `You save ${cart.discount.toLocaleString("en-IN")}`}</p>
          </div>
          <Button size="icon-sm" variant="outline" aria-label={`Remove coupon ${applied.code}`} disabled={busy} onClick={() => removeCoupon().catch(() => {})}>
            <X />
          </Button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (code.trim()) void apply(code);
          }}
          className="flex gap-2"
        >
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="ENTER CODE"
            aria-label="Coupon code"
            aria-invalid={!!error}
            maxLength={30}
            className="h-11 rounded-full px-4 text-sm font-bold uppercase shadow-none"
          />
          <Button type="submit" disabled={busy || !code.trim()}>Apply</Button>
        </form>
      )}

      {error && <p role="alert" className="text-sm font-bold text-destructive">⚠ {error}</p>}
      {cart?.coupon_notice && !applied && <p role="status" className="text-sm font-bold text-destructive">⚠ {cart.coupon_notice}. It was removed.</p>}

      {!applied && available.length > 0 && (
        <ul className="space-y-2" aria-label="Available coupons">
          {available.map((c) => (
            <li key={c.code}>
              <button
                type="button"
                disabled={busy}
                onClick={() => void apply(c.code)}
                className="w-full rounded-xl border-2 border-dashed border-ink bg-card px-3 py-2 text-left text-xs transition-colors hover:bg-sun disabled:opacity-50"
              >
                <span className="font-extrabold">{c.code}</span> <span className="font-medium">· {c.description}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
