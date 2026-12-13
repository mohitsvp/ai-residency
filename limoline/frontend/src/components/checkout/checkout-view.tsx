"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { RequireAuth } from "@/components/auth/require-auth";
import { useCart } from "@/components/cart/cart-provider";
import { PriceBreakdown } from "@/components/cart/price-breakdown";
import { Button } from "@/components/ui/button";
import { ApiError, api } from "@/lib/api";
import { ORDER_PLACED_KEY, type Address, type Order } from "@/lib/cart";
import { inr } from "@/lib/data";
import { AddressForm } from "./address-form";

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border-2 border-ink bg-card p-5 shadow-pop sm:p-6">
      <h2 className="mb-4 flex items-center gap-3 font-heading text-2xl font-extrabold uppercase">
        <span className="grid size-9 place-items-center rounded-full border-2 border-ink bg-sun text-base">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function CheckoutContents() {
  const { user } = useAuth();
  const { cart, ready, refresh } = useCart();
  const router = useRouter();
  const [address, setAddress] = useState<Address | null>(null);
  const [addressLoaded, setAddressLoaded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Address | null>("/account/address")
      .then(setAddress)
      .catch(() => {})
      .finally(() => setAddressLoaded(true));
  }, []);

  if (!ready || !cart || !addressLoaded) return <div className="h-72 animate-pulse rounded-3xl border-2 border-ink bg-muted" aria-busy aria-label="Loading checkout" />;

  if (cart.items.length === 0 && !placing) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border-2 border-ink bg-sun p-10 text-center shadow-pop-lg">
        <p className="text-6xl">🛍️</p>
        <h2 className="mt-3 font-heading text-3xl font-extrabold uppercase">Nothing to check out</h2>
        <p className="mt-2 font-medium">Your bag is empty.</p>
        <Button className="mt-6" size="lg" nativeButton={false} render={<Link href="/products" />}>Shop all products →</Button>
      </div>
    );
  }

  async function placeOrder() {
    setPlacing(true);
    setError("");
    try {
      const order = await api<Order>("/orders", { method: "POST" });
      try {
        sessionStorage.setItem(ORDER_PLACED_KEY, JSON.stringify({ id: order.id, total: order.total }));
      } catch {
        /* the order is placed either way; the banner is a nicety */
      }
      router.replace("/"); // replace: Back must not return to a checkout with a now-empty cart
      void refresh();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't place your order. Try again.");
      setPlacing(false);
      void refresh(); // the cart may have changed (stock, coupon)
    }
  }

  const showForm = editing || !address;
  const canPlace = !!address && !editing && !cart.has_issues && !placing;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
      <div className="space-y-6">
        <Section n={1} title="Delivery address">
          {showForm ? (
            <>
              {!address && <p className="mb-4 font-medium">No address saved yet. Where should we send your order?</p>}
              <AddressForm
                initial={address}
                defaultName={user?.name}
                onSaved={(a) => {
                  setAddress(a);
                  setEditing(false);
                }}
                onCancel={address ? () => setEditing(false) : undefined}
              />
            </>
          ) : (
            <div className="flex items-start justify-between gap-4 rounded-2xl border-2 border-ink bg-lime p-4">
              <div className="flex gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0" />
                <address className="text-sm font-medium not-italic leading-relaxed">
                  <strong className="text-base">{address.full_name}</strong>
                  <br />
                  {address.line1}
                  {address.line2 && `, ${address.line2}`}
                  <br />
                  {address.city}, {address.state} {address.pincode}
                  <br />
                  📞 {address.phone}
                </address>
              </div>
              <Button size="sm" variant="outline" onClick={() => setEditing(true)}>Change</Button>
            </div>
          )}
        </Section>

        <Section n={2} title="Payment">
          <p className="rounded-2xl border-2 border-ink bg-sun p-4 text-sm font-bold">💵 Cash on delivery. Pay when your order arrives. Online payments are coming soon.</p>
        </Section>
      </div>

      <aside className="h-fit space-y-5 rounded-3xl border-2 border-ink bg-card p-5 shadow-pop lg:sticky lg:top-24">
        <h2 className="font-heading text-2xl font-extrabold uppercase">Order summary</h2>
        <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
          {cart.items.map((i) => (
            <li key={i.product_id} className="flex items-center gap-3">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-lg border-2 border-ink bg-muted">
                <Image src={i.thumbnail} alt="" fill sizes="56px" className="object-contain p-1" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 text-sm font-bold">{i.title}</p>
                <p className="text-xs text-muted-foreground">Qty {i.qty}</p>
                {i.issue && <p className="text-xs font-bold text-destructive">⚠ {i.issue}</p>}
              </div>
              <p className="text-sm font-bold">{inr(i.line_total)}</p>
            </li>
          ))}
        </ul>

        <div className="border-t-2 border-dashed border-ink/40 pt-4">
          <PriceBreakdown cart={cart} />
          <p className="mt-3 text-xs font-medium">
            {cart.coupon ? `Coupon ${cart.coupon.code} applied. ` : "Have a coupon? "}
            <Link href="/cart" className="font-extrabold underline decoration-pink decoration-2 underline-offset-2">Change in cart</Link>
          </p>
        </div>

        {error && <p role="alert" className="rounded-2xl border-2 border-ink bg-pink px-4 py-3 text-sm font-bold">⚠ {error}</p>}
        {cart.has_issues && (
          <p role="alert" className="text-sm font-bold text-destructive">
            Some items are unavailable. <Link href="/cart" className="underline">Fix in your bag</Link>
          </p>
        )}

        <Button size="lg" className="w-full" disabled={!canPlace} onClick={placeOrder}>
          {placing ? "Placing order…" : `Place order · ${inr(cart.total)}`}
        </Button>
        {!address && <p className="text-center text-xs font-medium text-muted-foreground">Save your address to place the order.</p>}
      </aside>
    </div>
  );
}

export function CheckoutView() {
  return (
    <RequireAuth title="Log in to check out">
      <CheckoutContents />
    </RequireAuth>
  );
}
