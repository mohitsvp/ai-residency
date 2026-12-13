"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { RequireAuth } from "@/components/auth/require-auth";
import { Button } from "@/components/ui/button";
import { ApiError, api } from "@/lib/api";
import type { Order } from "@/lib/cart";
import { inr } from "@/lib/data";

function OrderContents({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Order>(`/orders/${id}`)
      .then(setOrder)
      .catch((e) => setError(e instanceof ApiError && e.status === 404 ? "We couldn't find that order." : "Couldn't load your order."));
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border-2 border-ink bg-sun p-10 text-center shadow-pop-lg">
        <p className="text-6xl">🫥</p>
        <h2 className="mt-3 font-heading text-3xl font-extrabold uppercase">{error}</h2>
        <Button className="mt-6" size="lg" nativeButton={false} render={<Link href="/products" />}>Back to the shop</Button>
      </div>
    );
  }
  if (!order) return <div className="h-72 animate-pulse rounded-3xl border-2 border-ink bg-muted" aria-busy aria-label="Loading order" />;

  const a = order.address;
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border-2 border-ink bg-lime p-8 text-center shadow-pop-lg">
        <p className="text-6xl">🎉</p>
        <h1 className="mt-2 font-heading text-4xl font-extrabold uppercase sm:text-5xl">Order placed!</h1>
        <p className="mt-2 font-medium">Thanks for shopping Loomline. Order <span className="font-extrabold">#{order.id.slice(-8).toUpperCase()}</span></p>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_20rem]">
        <ul className="h-fit space-y-3 rounded-3xl border-2 border-ink bg-card p-5 shadow-pop">
          {order.items.map((i) => (
            <li key={i.product_id} className="flex items-center gap-3">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border-2 border-ink bg-muted">
                <Image src={i.thumbnail} alt="" fill sizes="64px" className="object-contain p-1" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold leading-tight">{i.title}</p>
                <p className="text-sm text-muted-foreground">{inr(i.price)} × {i.qty}</p>
              </div>
              <p className="font-bold">{inr(i.line_total)}</p>
            </li>
          ))}
        </ul>

        <div className="space-y-4">
          <div className="rounded-3xl border-2 border-ink bg-card p-5 shadow-pop">
            <h2 className="mb-2 font-heading text-lg font-extrabold uppercase">Delivering to</h2>
            <address className="text-sm font-medium not-italic leading-relaxed">
              {a.full_name}<br />{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city}, {a.state} {a.pincode}<br />📞 {a.phone}
            </address>
          </div>
          <dl className="space-y-1.5 rounded-3xl border-2 border-ink bg-card p-5 text-sm font-medium shadow-pop">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(order.subtotal)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between font-bold text-emerald-700"><dt>Coupon {order.coupon_code}</dt><dd>−{inr(order.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Shipping</dt><dd>{order.shipping ? inr(order.shipping) : "FREE"}</dd></div>
            <div className="flex justify-between border-t-2 border-dashed border-ink/40 pt-2 font-heading text-xl font-extrabold"><dt>Total</dt><dd>{inr(order.total)}</dd></div>
            <p className="pt-1 text-xs text-muted-foreground">Pay {order.payment_method === "cod" ? "on delivery (cash)" : ""}</p>
          </dl>
        </div>
      </div>

      <div className="text-center">
        <Button size="lg" nativeButton={false} render={<Link href="/products" />}>Keep shopping →</Button>
      </div>
    </div>
  );
}

export function OrderView({ id }: { id: string }) {
  return (
    <RequireAuth title="Log in to see your order">
      <OrderContents id={id} />
    </RequireAuth>
  );
}
