# Everloom Account Wireframes (TODO 0.6)

Mobile (360px) first, then desktop. Legend as in `WIREFRAMES_STOREFRONT.md`. Requirements: AUTH-1 to AUTH-7, ORD-1 to ORD-5, REV-3 to REV-5.
Context: auth is owned by the Render api; the web app uses a same-origin session cookie (`ARCHITECTURE.md`). Guests stay guests (`DECISIONS.md`).

## Route map
| Route | Access | Notes |
|---|---|---|
| `/login`, `/signup` | Signed-out only (signed-in users redirect to `/account/orders`) | Accept `?next=` (same-site paths only, validated) |
| `/forgot-password`, `/reset-password?token=` | Signed-out | |
| `/account` | Signed in | Redirects to orders in MVP; profile editing is out of MVP |
| `/account/orders`, `/account/orders/[orderNumber]` | Signed in, owner only | 404 (not 403) for other users' orders |
| `/account/addresses` | Signed in | P1, saved addresses used at checkout (CHK-2) |
| Review form | Inline on PDP, modal on mobile | See section 5 |

---
## 1. Login (AUTH-1, AUTH-4)

Mobile
```
+------------------------------------+
| header (reduced)                   |
| Welcome back                       |  H1
| [ G  Continue with Google ]        |
| ------------- or ----------------- |
| Email *          [______________]  |
| Password *       [_________] (eye) |
| [ ] Keep me signed in (30 days)    |
| [ Sign in ]                        |
| Forgot your password?              |
| New to Everloom? Create account    |
+------------------------------------+
```
Desktop: centered card 420px on off-white background, brand image panel optional on the left (decorative, hidden from assistive tech).
Rules:
- Error copy is generic: "Email or password is incorrect" (no account enumeration).
- After 5 failed attempts per email and IP the api returns 429; UI shows "Too many attempts. Try again in a few minutes" with the wait time (AUTH-6).
- Google account with the same verified email links to the existing account.
- Success: redirect to `next` or `/account/orders`; the guest cart merges into the account cart (CRT-2) and a toast confirms "Your cart was updated" if items merged.
- States: submitting = button spinner and fields read-only; api unreachable = "We couldn't reach the store. Try again" [ Retry ]; Google cancelled = back to form, no error.

## 2. Signup (AUTH-1, AUTH-2)
```
+------------------------------------+
| Create your account                |
| [ G  Continue with Google ]        |
| ------------- or ----------------- |
| First name *     [______________]  |
| Email *          [______________]  |
| Password *       [_________] (eye) |
| ====----  Fair  (strength meter)   |
| At least 10 characters, not common |
| [ ] Email me news and offers (opt) |  unchecked by default
| [ Create account ]                 |
| By continuing you accept Terms and |
| Privacy Policy                     |
| Already have an account? Sign in   |
+------------------------------------+
```
Rules: minimum 10 characters, checked against a common-password list, no forced symbol rules; strength text, not color only; paste allowed (password managers); server enforces the same rules. Duplicate email: api responds as if successful where possible and emails the owner a notice, or shows "An account with this email exists. Sign in" (choose in 4.2; the second is simpler and acceptable for MVP). Email verification (AUTH-7) is P2, so accounts work immediately.

## 3. Password reset (AUTH-3)

Request `/forgot-password`
```
+------------------------------------+
| Reset your password                |
| Enter your email and we'll send    |
| a link.                            |
| Email *          [______________]  |
| [ Send reset link ]                |
| Back to sign in                    |
+------------------------------------+
```
After submit (always the same message, whether or not the account exists):
```
| (mail icon) Check your email       |
| If an account exists for a@b.com,  |
| a link is on its way. It expires   |
| in 60 minutes.                     |
| Didn't get it? [ Send again ] (60s)|
```
Set new password `/reset-password?token=...`
```
| Choose a new password              |
| New password *   [_________] (eye) |
| ====----  Fair                     |
| [ Update password ]                |
```
- Token: single use, 60 minute expiry, stored hashed. Expired or used token: "This link has expired" with [ Request a new link ].
- Success: all other sessions are signed out, user is signed in or sent to login with toast "Password updated"; a "your password was changed" email is sent.
- Rate limited per email and IP (AUTH-6).

## 4. Order history (ORD-1)

Mobile
```
+------------------------------------+
| header                             |
| Account:  Orders | Addresses       |  tabs (Addresses P1)
| Your orders                        |
| +--------------------------------+ |
| | EV-100234            Rs 3,897  | |
| | 6 Dec 2026       [Shipped]     | |  status badge: text + icon
| | {im}{im}{im}  2 items          | |
| |                    View order >| |
| +--------------------------------+ |
| | EV-100198            Rs 1,299  | |
| | 28 Nov 2026     [Delivered]    | |
| +--------------------------------+ |
| < 1 [2] >   10 per page            |
+------------------------------------+
```
Desktop: table rows (Order, Date, Items thumbnails, Status, Total, View), sorted newest first; account tabs as a left side nav.
States: loading = 3 card skeletons; empty = "No orders yet" + [ Start shopping ]; error = Retry; pending-payment orders show "Awaiting payment" with [ Complete payment ] while within the hold window, else "Expired" (P1).
Buy again (ORD-5) and guest order lookup (ORD-4) are P2 and not drawn; reserve a link slot in the order card.

## 5. Order detail and status timeline (ORD-2, ORD-3)

Mobile
```
+------------------------------------+
| < Orders                           |
| Order EV-100234                    |
| Placed 6 Dec 2026                  |
| +--------------------------------+ |
| | Status timeline                | |
| |  (x) Order placed    6 Dec     | |
| |  |                             | |
| |  (x) Paid            6 Dec     | |
| |  |                             | |
| |  (x) Packed          7 Dec     | |
| |  |                             | |
| |  (o) Shipped         8 Dec     | |  current step emphasized
| |  |   Delhivery  AWB 1234...  > | |  carrier + tracking link (7.12)
| |  ( ) Delivered       est 12 Dec| |
| +--------------------------------+ |
| Items                              |
| {im} Linen Shirt  Sage / M         |
|      Rs 2,499 x 1                  |  price paid at purchase time
|      [ Write a review ] (delivered)|
| {im} Cotton Tee ...                |
| ---------------------------------- |
| Subtotal                 Rs 3,798  |
| Shipping                    Rs 99  |
| Total paid (GST incl.)   Rs 3,897  |
| Payment: Paid by card ****4242     |  from Stripe metadata, no raw data
| Ship to: Anika, line 1, Pune 411001|
| Need help? Contact us              |
| Returns: 30 days from delivery     |
+------------------------------------+
```
Desktop: two columns, items and totals left; timeline, address, payment right.
Timeline rules:
- Steps are Pending (shown as "Order placed"), Paid, Packed, Shipped, Delivered. Cancelled replaces the remaining steps with "Cancelled on date" and the refund status (7.13).
- Rendered as an ordered list, current step marked `aria-current="step"`, dates as text; not color-only.
- Item names, prices and variants come from order snapshots, so later catalog edits don't change history.
- Access: 404 if the order doesn't belong to the signed-in user (ORD-3). Guests reach their order via the signed link in the email or the success page.
- States: loading skeleton; error Retry; missing order 404 with link back to orders.

## 6. Review form (REV-3 to REV-5)

Entry points: PDP "Write a review", and "Write a review" on delivered order items (deep link `/products/[slug]?review=1`).
Mobile opens as a full-height sheet; desktop as a modal.
```
+------------------------------------+
| Review Linen Shirt             [X] |
| {im} Sage / M                      |
| Your rating *                      |
| ( ) ( ) ( ) ( ) ( )  stars, arrows |
|  "Fits true to size" label on pick |
| Title (optional)  [______________] |
| Your review                        |
| [                                ] |
| [                                ] |
|                          0 / 2000  |
| Shown as: Anika (first name only)  |
| [ Submit review ]                  |
+------------------------------------+
```
Rules:
- One review per user per product; if one exists, the form opens in edit mode with [ Delete my review ] (confirm dialog) (REV-5).
- Not signed in: "Sign in to write a review" with `next` returning to the PDP.
- Signed in but no delivered purchase: "Only customers who've received this item can review it" (REV-4, P1). For P0 builds, all signed-in users may review, no Verified badge.
- Rating required; body optional or minimum 10 chars if given (decide in 6.3; default optional); body max 2,000 enforced on server; plain text only, escaped on output.
- Success toast "Thanks, your review is live"; the PDP summary updates (cached average recalculated, REV-7). Moderation is after the fact: admin can hide (REV-6).
- States: submitting spinner; validation errors inline; api error keeps typed text and shows Retry.

---
## Shared rules
- All forms: visible labels, `autocomplete` attributes (email, current-password, new-password, name), errors linked to fields, focus to first error, 44px targets.
- Password fields: show/hide toggle with accessible name; never log or echo values.
- Signed-in header: account menu shows first name, Orders, Sign out; Admin link only for admin role.
- Session expired mid-action: api returns 401, web sends the user to `/login?next=` and restores the action where safe (cart add), never silently drops form text for reviews.
- Logout (AUTH-4): POST, clears cookie, returns to home with toast; cart for signed-in user stays on the account.
- Analytics: `sign_up` on account creation (not on form view), `login` optional; no PII in event payloads.
