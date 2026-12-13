"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { RequireAuth } from "@/components/auth/require-auth";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { inr } from "@/lib/data";
import { maxQtyFor, type CartItem } from "@/lib/cart";
import { useCart } from "./cart-provider";
import { CouponBox } from "./coupon-box";
import { PriceBreakdown } from "./price-breakdown";

const BGS = ["bg-lime", "bg-sky", "bg-lilac", "bg-sun", "bg-pink"];

function ItemRow({ item, onError }: { item: CartItem; onError: (m: string) => void }) {
  const { busy, setQty, remove } = useCart();
  const max = maxQtyFor(item);
  const act = (fn: () => Promise<void>) => fn().catch((e) => onError(e instanceof ApiError ? e.message : "Something went wrong"));

  return (
    <li className="flex gap-4 rounded-2xl border-2 border-ink bg-card p-3 shadow-pop sm:p-4">
      <Link href={`/products/${item.product_id}`} className={`${BGS[item.product_id % BGS.length]} relative size-24 shrink-0 overflow-hidden rounded-xl border-2 border-ink sm:size-28`}>
        <Image src={item.thumbnail} alt={item.title} fill sizes="112px" className="object-contain p-1.5" />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-muted-foreground">{item.brand}</p>
            <Link href={`/products/${item.product_id}`} className="line-clamp-2 font-bold leading-tight hover:underline">{item.title}</Link>
          </div>
          <p className="shrink-0 font-heading text-lg font-extrabold">{inr(item.line_total)}</p>
        </div>

        <p className="text-sm">
          {inr(item.price)}
          {item.mrp > item.price && <span className="ml-2 text-xs text-muted-foreground line-through">{inr(item.mrp)}</span>}
          <span className="text-muted-foreground"> each</span>
        </p>

        {item.issue && <p role="alert" className="w-fit rounded-lg border-2 border-ink bg-pink px-2 py-1 text-xs font-bold">⚠ {item.issue}</p>}

        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-center rounded-full border-2 border-ink bg-background" role="group" aria-label={`Quantity of ${item.title}`}>
            <button type="button" aria-label="Decrease quantity" disabled={busy || item.qty <= 1} onClick={() => act(() => setQty(item.product_id, item.qty - 1))} className="grid size-9 place-items-center rounded-l-full hover:bg-sun disabled:opacity-40">
              <Minus className="size-4" />
            </button>
            <span className="w-8 text-center text-sm font-extrabold" aria-live="polite">{item.qty}</span>
            <button type="button" aria-label="Increase quantity" disabled={busy || item.qty >= max} onClick={() => act(() => setQty(item.product_id, item.qty + 1))} className="grid size-9 place-items-center rounded-r-full hover:bg-sun disabled:opacity-40">
              <Plus className="size-4" />
            </button>
          </div>
          <button type="button" disabled={busy} onClick={() => act(() => remove(item.product_id))} className="flex items-center gap-1 text-sm font-bold text-muted-foreground hover:text-destructive disabled:opacity-50">
            <Trash2 className="size-4" /> Remove
          </button>
        </div>
      </div>
    </li>
  );
}

function CartContents() {
  const { cart, ready, busy } = useCart();
  const [error, setError] = useState("");

  if (!ready || !cart) return <div className="h-72 animate-pulse rounded-3xl border-2 border-ink bg-muted" aria-busy aria-label="Loading cart" />;

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border-2 border-ink bg-sun p-10 text-center shadow-pop-lg">
        <p className="text-6xl">🛍️</p>
        <h2 className="mt-3 font-heading text-3xl font-extrabold uppercase">Your bag is empty</h2>
        <p className="mt-2 font-medium">Nothing here yet. Go find something loud.</p>
        <Button className="mt-6" size="lg" nativeButton={false} render={<Link href="/products" />}>Shop all products →</Button>
      </div>
    );
  }

  const afterDiscount = cart.subtotal - cart.discount;
  const toFree = cart.free_shipping_threshold - afterDiscount;
  const progress = Math.min(100, (afterDiscount / cart.free_shipping_threshold) * 100);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem]" aria-busy={busy}>
      <div className="space-y-4">
        {cart.shipping > 0 && toFree > 0 ? (
          <div className="rounded-2xl border-2 border-ink bg-card p-4">
            <p className="text-sm font-bold">Add {inr(toFree)} more for <span className="text-pink">free shipping</span> 🚚</p>
            <div className="mt-2 h-3 overflow-hidden rounded-full border-2 border-ink bg-muted">
              <div className="h-full bg-lime transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : (
          <p className="rounded-2xl border-2 border-ink bg-lime p-4 text-sm font-bold">🎉 You&apos;ve unlocked free shipping!</p>
        )}

        {error && <p role="alert" className="rounded-2xl border-2 border-ink bg-pink px-4 py-2 text-sm font-bold">⚠ {error}</p>}

        <ul className={`space-y-4 transition-opacity ${busy ? "opacity-60" : ""}`}>
          {cart.items.map((i) => <ItemRow key={i.product_id} item={i} onError={setError} />)}
        </ul>
      </div>

      <aside className="h-fit space-y-6 rounded-3xl border-2 border-ink bg-card p-5 shadow-pop lg:sticky lg:top-24">
        <CouponBox />
        <div className="border-t-2 border-dashed border-ink/40 pt-5">
          <h3 className="mb-3 font-heading text-lg font-extrabold uppercase">Order summary</h3>
          <PriceBreakdown cart={cart} />
        </div>
        {cart.has_issues && <p role="alert" className="text-sm font-bold text-destructive">Fix the flagged items to continue.</p>}
        <Button size="lg" className="w-full" disabled={cart.has_issues || busy} nativeButton={false} render={<Link href="/checkout" />}>
          Checkout →
        </Button>
        <Button variant="ghost" className="w-full" nativeButton={false} render={<Link href="/products" />}>Keep shopping</Button>
      </aside>
    </div>
  );
}

export function CartView() {
  return (
    <RequireAuth title="Log in to see your bag">
      <CartContents />
    </RequireAuth>
  );
}
