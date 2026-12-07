# Everloom Checkout Wireframes (TODO 0.5)

Mobile (360px) first, then desktop. Legend as in `WIREFRAMES_STOREFRONT.md`. Requirements: CHK-1 to CHK-5, PAY-1 to PAY-5.
Decisions applied: India, INR, GST-inclusive prices; guest stays guest (`DECISIONS.md`); Stripe; Vercel web plus Render api (`ARCHITECTURE.md`).

## Flow and server behavior
```
/cart -> /checkout (one page, 3 sections)
  1 Contact + Address   2 Shipping   3 Payment
        |
 [Pay Rs X] -> api POST /v1/checkout/orders
        (transaction: re-validate stock and prices, create Order=Pending,
         reserve stock, compute totals, create Stripe PaymentIntent, return client secret)
        -> Stripe Payment Element confirms in browser (card data goes to Stripe only)
        -> redirect /checkout/result?order=ID
        -> page polls api GET /v1/orders/ID/status (max 30s) while the Stripe webhook
           (api, verified, idempotent) marks it Paid
              Paid   -> success view
              Failed -> failure view with Retry (same order, same reservation)
              still Pending after 30s -> "Confirming your payment" view
```
Rules: the redirect never marks an order Paid (PAY-2); totals shown are always from the api (CHK-4); the pay button disables on click and sends an idempotency key (PAY-5); stock is reserved for 30 min, a Render cron job releases it (PAY-3).

Payment UI choice: **embedded Stripe Payment Element** (keeps the brand feel, one page). Fallback if Stripe account limits in India block it: Stripe-hosted Checkout page, same flow, section 3 becomes a redirect.

---
## 1. Checkout page `/checkout`

Header is reduced: logo (links to cart), "Secure checkout" lock text, no nav or search. No footer links except policies.

Mobile (single column; order summary collapsed at top)
```
+------------------------------------+
| <  EVERLOOM          Secure checkout|
+------------------------------------+
| v Order summary (2)     Rs 3,897   |  tap to expand items
+------------------------------------+
| Have an account? Sign in           |  guests only; or "Signed in as a@b.com"
+------------------------------------+
| 1  Contact                         |
| Email *          [______________]  |
| [ ] Email me order updates (opt)   |
| 2  Shipping address                |
| Saved addresses (signed in):       |
|  (o) Home - Anika, Pune 411001     |
|  ( ) Use a new address             |
| Full name *      [______________]  |
| Phone *          [+91 __________]  |
| Address line 1 * [______________]  |
| Address line 2   [______________]  |
| City *           [______________]  |
| State *          [ Select v    ]   |
| PIN code *       [______]          |
| [ ] Save this address (signed in)  |
| 3  Shipping method                 |
| (o) Standard, 3 to 6 days  Rs 99   |
|     (free above Rs 1,999)          |
| 4  Payment                         |
| [ Stripe Payment Element:        ] |
| [  Card number                   ] |
| [  MM/YY        CVC              ] |
| Lock icon: Payments secured by Stripe. We never see your card details. |
| ---------------------------------- |
| Subtotal                 Rs 3,798  |
| Shipping                    Rs 99  |
| GST included              Rs 407  |
| Total                    Rs 3,897  |
| [ Pay Rs 3,897 ]                   |  sticky bottom on mobile
| By paying you accept Terms and     |
| Returns policy (30 days)           |
+------------------------------------+
```
Desktop (two columns)
```
+----------------------------------------------------------------------------+
| EVERLOOM                                                    Secure checkout |
+------------------------------------------------+---------------------------+
| Contact                                        | Order summary (sticky)    |
| Shipping address                               | {im} Linen Shirt  x1 2,499|
| Shipping method                                | {im} Cotton Tee   x1 1,299|
| Payment                                        | Promo code (P2, hidden)   |
| [ Pay Rs 3,897 ]  terms                        | Subtotal           3,798  |
|                                                | Shipping              99  |
|                                                | GST included         407  |
|                                                | Total            Rs 3,897 |
|                                                | Edit cart >               |
+------------------------------------------------+---------------------------+
```
Sections stay on one page (not a stepper) to reduce friction; completed sections show a summary line with Edit. Progress is implicit; no fake step counters.

### Field rules (validated on blur and again on the server, field-level errors, CHK-2)
| Field | Rule |
|---|---|
| Email | Valid format; required for guests |
| Phone | Indian mobile, 10 digits after +91 |
| PIN code | 6 digits, first digit 1 to 9; state must match PIN prefix if lookup available (else only format) |
| Name, line 1, city, state | Required, trimmed, max lengths |
Errors: inline under the field with icon, linked by `aria-describedby`; on submit, focus moves to the first invalid field and an error summary banner lists them.

### Shipping method (CHK-3)
Single option at launch: Standard flat Rs 99, free when subtotal is at or above the configurable threshold (default Rs 1,999, to confirm). Shown as a radio so more methods can be added later. Threshold and rate come from api config, never hardcoded in web.

### Page states
- **Loading** (cart and totals fetch): summary skeleton, form usable.
- **Empty cart**: redirect to `/cart` empty state.
- **Stock changed** (revalidation on load or on Pay): banner "Linen Shirt M now has 1 left" with [ Update cart ]; Pay disabled until resolved; no order created.
- **Price changed**: banner with the new total, user must confirm by pressing Pay again.
- **API unavailable** (Render waking or down): "We couldn't reach the store. Your cart is safe." [ Retry ]; Pay disabled; skeleton while retrying.
- **Pay in progress**: button shows spinner and "Processing", form fields read-only, `aria-busy`; leaving the page prompts a warning.
- **Card declined / 3-D Secure fail**: inline error above the Payment Element in plain words ("Your card was declined. Try another card."); fields kept; order stays Pending, reservation held; button re-enabled.

---
## 2. Success view `/checkout/result?order=ID` (PAY-4)

```
Mobile                                    Desktop
+------------------------------------+    +-----------------------------------------------+
| (check icon)                       |    | (check)  Thank you, Anika                      |
| Thank you, Anika                   |    | Order EV-100234 is confirmed                   |
| Order EV-100234 is confirmed.      |    +---------------------------+-------------------+
| We emailed a receipt to a@b.com    |    | Items list                | Delivery address  |
| ---------------------------------- |    | {im} Linen Shirt x1       | Anika, ...        |
| Estimated delivery: 3 to 6 days    |    | {im} Cotton Tee  x1       | Shipping: Standard|
| {im} Linen Shirt   Sage/M  2,499   |    | Total paid  Rs 3,897      | Payment: Paid     |
| {im} Cotton Tee    ...     1,299   |    +---------------------------+-------------------+
| Total paid              Rs 3,897   |    | [ Track order ]  [ Continue shopping ]        |
| Ship to: Anika, Pune 411001        |    | Guests: "Create an account to track orders"   |
| [ Track order ]  (signed in)       |    +-----------------------------------------------+
| [ Continue shopping ]              |
| Guest: Create account? [ Sign up ] |   prefilled email, optional, no pressure
+------------------------------------+
```
- Only shown when the api reports **Paid**. Cart is cleared at that moment.
- Reloading is safe (reads order by ID; guests need a signed order token in the URL, others need ownership, ORD-3).
- Analytics: `payment_succeeded` fires once per order.

### Pending-confirmation view (webhook not yet received after 30s)
```
(clock icon)  Confirming your payment...
We haven't heard back from your bank yet. Don't pay again.
We'll email you at a@b.com as soon as it's confirmed.
[ Check again ]   [ Continue shopping ]
```
No retry-payment button here, to prevent double charges.

---
## 3. Failure view (PAY-4)

```
Mobile                                    Desktop
+------------------------------------+    +----------------------------------------------+
| (alert icon)                       |    | (alert)  Payment didn't go through           |
| Payment didn't go through          |    | Your card was declined. You haven't been     |
| Your card was declined. You        |    | charged. Your items are held for 28 min.     |
| haven't been charged.              |    | [ Try again ]  [ Use another payment method ]|
| Items held for 28 min              |    | [ Back to cart ]   Need help? Contact us     |
| [ Try again ]                      |    +----------------------------------------------+
| [ Back to cart ]                   |
| Need help? Contact us              |
+------------------------------------+
```
- Reason text maps from Stripe decline codes to plain words (insufficient funds, declined, authentication failed, expired card, generic); never expose raw codes.
- **Try again** returns to `/checkout` with the same pending order, address kept, new payment attempt, same idempotency family so no duplicate order.
- Reservation expired: "Your hold expired. Some items may have sold out" then re-validate cart.
- Analytics: `payment_failed` with reason category.

---
## 4. Confirmation email (sent by api through Resend after webhook marks Paid)

Plain-text alternative included; width 600px; brand colors from tokens (inline CSS); body text charcoal on off-white, button accent with white label (AA).
```
Subject: Your Everloom order EV-100234 is confirmed
Preheader: Thank you, Anika. We're getting your order ready.

+--------------------------------------+
| EVERLOOM                             |
| Thank you, Anika.                    |
| We've received your order and        |
| payment of Rs 3,897.                 |
|                                      |
| Order EV-100234   6 Dec 2026         |
| ------------------------------------ |
| {img} Linen Shirt - Sage / M  x1 2,499|
| {img} Cotton Tee  - Ecru / S  x1 1,299|
| Subtotal                      3,798  |
| Shipping                         99  |
| Total (GST included)          3,897  |
|                                      |
| Shipping to                          |
| Anika, line 1, Pune 411001           |
| Standard, 3 to 6 days                |
|                                      |
| [ View your order ]                  |  signed link for guests
|                                      |
| Returns within 30 days. See policy.  |
| Questions? Reply to this email.      |
| (c) Everloom  Privacy  Terms         |
+--------------------------------------+
```
Related emails (needed later, same template): shipped with carrier and tracking (7.12), cancelled and refunded (7.13), password reset (4.3).
Sent once per order (idempotent by order ID); failures are retried by the api and logged, they never change order status.

---
## 5. Acceptance checklist for this phase
- [ ] Guest and signed-in paths both reach success (CHK-1)
- [ ] Every error state above has copy and a recovery action
- [ ] Double-click on Pay creates one order and one charge (PAY-5)
- [ ] Redirect alone never shows success; only a Paid order does (PAY-2)
- [ ] Keyboard-only completion possible; errors announced; no focus loss when sections update
- [ ] Mobile Pay button not hidden behind the keyboard

Note: all amounts in these wireframes are illustrative. GST shown is 12% inclusive on the item subtotal for the sample; real rates depend on product price bands and must be confirmed with the business or an accountant (open item for 5.4).
