import { inr } from "@/lib/data";
import type { Cart } from "@/lib/cart";

export function PriceBreakdown({ cart }: { cart: Cart }) {
  const row = "flex items-center justify-between";
  return (
    <dl className="space-y-2 text-sm font-medium">
      <div className={row}>
        <dt>Subtotal ({cart.item_count} item{cart.item_count === 1 ? "" : "s"})</dt>
        <dd>{inr(cart.subtotal)}</dd>
      </div>
      {cart.coupon && cart.discount > 0 && (
        <div className={`${row} font-bold text-emerald-700`}>
          <dt>Coupon {cart.coupon.code}</dt>
          <dd>−{inr(cart.discount)}</dd>
        </div>
      )}
      <div className={row}>
        <dt>Shipping</dt>
        <dd>{cart.shipping === 0 ? <span className="font-bold text-emerald-700">FREE</span> : inr(cart.shipping)}</dd>
      </div>
      <div className={`${row} border-t-2 border-dashed border-ink/40 pt-3 font-heading text-2xl font-extrabold`}>
        <dt>Total</dt>
        <dd>{inr(cart.total)}</dd>
      </div>
      <p className="text-xs text-muted-foreground">Inclusive of all taxes</p>
    </dl>
  );
}
