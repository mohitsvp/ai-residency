# Everloom Admin Wireframes (TODO 0.7)

Desktop-first (admins work at a desk), with a defined mobile layout (360px) because order fulfilment happens on phones. Legend as in `WIREFRAMES_STOREFRONT.md`. Requirements: ADM-P1 to ADM-P9, ADM-O1 to ADM-O7, AUTH-5.
Shared tokens and components with the storefront (`design-tokens.css`, `COMPONENTS.md`): admin uses the compact `sm` button (36px) on desktop and the 44px size on mobile.
Security context: every admin route and every api endpoint behind it requires the admin role, checked in the Render api (web guards are only UX). Admin pages are `noindex`, never cached on Vercel, and every mutation is written to an audit trail (who, what, when).

## Route map
| Route | Purpose | Priority |
|---|---|---|
| `/admin` | Dashboard (P2); in MVP redirects to `/admin/orders` | P2 |
| `/admin/products`, `/admin/products/new`, `/admin/products/[id]` | Catalog | P0 |
| `/admin/categories`, `/admin/collections` | Taxonomy | P1 |
| `/admin/reviews` | Moderation | P1 |
| `/admin/orders`, `/admin/orders/[orderNumber]` | Fulfilment | P0 |

## Shell
Desktop
```
+--------------------------------------------------------------------------+
| EVERLOOM Admin                                   Anika (admin) v  View store|
+-----------------+--------------------------------------------------------+
| Orders      (3) |  Page title                          [ Primary action ]  |
| Products        |  breadcrumbs                                             |
| Categories      |  ------------------------------------------------------  |
| Collections     |  page content                                            |
| Reviews     (2) |                                                          |
+-----------------+--------------------------------------------------------+
```
Counts: orders awaiting packing, reviews awaiting attention (P1). Mobile: sidebar becomes a menu drawer; tables become cards (see each section).
Non-admin user hitting `/admin`: 404 page. Signed-out: redirect to login with `next`.

---
## 1. Product table (ADM-P1)

Desktop
```
+--------------------------------------------------------------------------+
| Products (187)                                       [ + New product ]   |
| [ Search name or SKU  Q ]  Status [All v]  Category [All v]  Sort [Newest v]|
| (Active x) (Tops x)  Clear                                               |
+--+------+-------------------+----------+----------+-------+---------+----+
|[]| img  | Name              | Category | Status   | Stock | Price   | .. |
+--+------+-------------------+----------+----------+-------+---------+----+
|[]|{im}  | Linen Shirt       | Tops     | Active   | 42    | 2,499   | >  |
|[]|{im}  | Cotton Tee        | Tops     | Draft    | 0     | 1,299   | >  |
|[]|{im}  | Wool Scarf        | Acc.     | Archived | 5     | 1,799   | >  |
+--+------+-------------------+----------+----------+-------+---------+----+
| < 1 [2] 3 >   Showing 1 to 25 of 187                    Rows: [25 v]     |
+--------------------------------------------------------------------------+
```
- Search covers name, slug and variant SKU. Sort by newest, name, price, stock. Filters and sort live in the URL.
- Stock column is the sum across variants; badge "Low" at 5 or fewer in any variant (threshold configurable).
- Row actions menu: Edit, View on store, Archive, Duplicate (P2).
- Checkbox column and bulk bar (Publish, Archive) are P2 (ADM-P7); reserve the column, hide until built.
- Mobile: each product is a card (image, name, status badge, stock, price); filters in a bottom sheet.
- States: loading skeleton rows; empty (no products): "Add your first product" + [ New product ]; empty (filters): "No products match" + [ Clear filters ]; error: Retry.

---
## 2. Product form (ADM-P2 to ADM-P6)

Create and edit share one page. Sections as tabs on desktop and stacked sections on mobile. A sticky action bar holds [ Save ] and status.
```
+--------------------------------------------------------------------------+
| < Products   Linen Shirt                   [Draft v]  [ Save ] [ Preview ]|
| Tabs: Details | Variants (5) | Images (4)                                |
+--------------------------------------------------------------------------+
```
### Details tab
```
| Name *            [ Linen Shirt                          ]               |
| Slug *            [ linen-shirt ] (auto from name, editable, unique)     |
| Description *     [ rich text: paragraphs, lists only    ]               |
| Category *        [ Tops v ]            (exactly one)                    |
| Collections       [ The Essentials x ][ New x ] [ + add ] (many)         |
| Fabric            [ 100% European linen ]                                |
| Fit notes         [ Relaxed, model is 5'9" wears M ]                     |
| Care              [ Machine wash cold ... ]                              |
| Status            ( ) Draft  (o) Active  ( ) Archived                    |
| [x] Featured on home page                                                |
| SEO (optional)    Title [____] Meta description [____]  (defaults auto)  |
```
- Active requires: name, slug, category, at least one variant with price, at least one image with alt text. The api returns field-level errors (ADM-P6); web shows them inline, summarizes at top, and focuses the first.
- Slug change on an Active product shows a warning that old URLs will break; api keeps a redirect from the old slug (P1).
- Unsaved changes prompt on leaving. Save is one request per tab; the page shows "Saved 2 min ago".

### Variants tab (ADM-P3)
```
| [ + Add variant ]   [ Generate sizes x colors ] (P1)                     |
+------+--------+-----------+----------+----------+--------+------+-------+
| Size | Color  | SKU *     | Price *  | Compare  | Stock  | Act. | ...   |
+------+--------+-----------+----------+----------+--------+------+-------+
| S    | Sage   | LS-SAG-S  | 2,499    | 3,199    | 12     | [x]  | Delete|
| M    | Sage   | LS-SAG-M  | 2,499    |          | 0      | [x]  | Delete|
+------+--------+-----------+----------+----------+--------+------+-------+
```
- Inputs are in rupees with two decimals and stored as integer paise; the table shows the formatted value.
- SKU unique across all products (checked on blur by api, enforced by DB). Size and color unique as a pair per product. Color has a name and a swatch hex value; the name is always shown on the storefront.
- Compare-at must exceed price. Stock is a whole number at or above 0; the page shows reserved stock separately as read-only ("2 reserved") to avoid editing fights with checkout.
- Delete variant: if it appears in any order it is deactivated instead (archive rule), with a confirm dialog that says so.
- Goal: create a product with variants in under 5 minutes (TODO 7.8); keep Tab order row-wise, Enter adds a row.

### Images tab (ADM-P4)
```
| Add image by URL  [ https://images.unsplash.com/...      ] [ Add ]       |
+--------------------------------------------------------------------------+
| ::  {thumb}  Alt text *   [ Sage linen shirt on a hanger ]  (primary)    |
|              Credit       [ Photo by Name on Unsplash    ]  [ Remove ]    |
| ::  {thumb}  Alt text *   [ ... ]                       [ Make primary ]  |
| Color (optional) [ Sage v ]  links the image to a color for the gallery  |
+--------------------------------------------------------------------------+
```
- `::` is the drag handle; reordering also available with Move up and Move down buttons (keyboard accessible).
- URL validation: https only, image content type, allowed host list (Unsplash for now, matches the Next Image allow-list); preview shown before saving.
- Exactly one primary image; removing the primary promotes the next. Alt text required before Active. Credit shown on the PDP.

### Archive and delete (ADM-P5)
- Danger zone at the bottom of Details: [ Archive product ] always available; [ Delete permanently ] only when the product has zero orders.
- Confirm dialog names the product, states the consequence ("It will disappear from the store. Existing orders keep their details."), destructive button labeled with the action, focus starts on Cancel.
- Archived products are hidden from the store, search and sitemap, remain in admin, and can be restored to Draft.

---
## 3. Categories and collections (ADM-P8, P1)
```
+--------------------------------------------------------------------------+
| Collections (4)                                      [ + New collection ]|
+----------------+----------------------+-----------+--------+-------------+
| Name           | Slug                 | Products  | Order  | ...         |
| New Arrivals   | new-arrivals         | 12        | :: 1   | Edit        |
| The Essentials | the-essentials       | 18        | :: 2   | Edit        |
+----------------+----------------------+-----------+--------+-------------+
```
Edit side panel: name, slug, description (shown on the storefront header), hero image URL with alt text, active toggle, and a product picker (search and add or remove, ordering within the collection optional). Categories are the same screen with an optional parent for sub-categories (one level deep in MVP).
Delete a category with products: blocked with "Move or archive its 14 products first"; empty ones can be deleted after confirmation. Home sections "New Arrivals / The Essentials / Fabrics We Love" map to collections named in config.

---
## 4. Review moderation (ADM-P9 / REV-6, P1)
```
+--------------------------------------------------------------------------+
| Reviews     Status [All v]  Rating [All v]  [ Search text or product Q ]  |
+--------------------------------------------------------------------------+
| ***** Anika S. on Linen Shirt   6 Dec     Visible                        |
| "Soft after one wash..."                                                 |
|                                          [ Hide ]  [ Delete ]  [ View ] |
| *.... Raj K. on Cotton Tee      5 Dec     Hidden (by Anika, 6 Dec)       |
|                                          [ Unhide ]  [ Delete ]          |
+--------------------------------------------------------------------------+
```
Hide removes the review from the storefront and recalculates the product's cached rating (REV-7); Delete is permanent and confirmed. Reviews are shown newest first with hidden ones filterable. Reporting by customers is out of MVP.

---
## 5. Order table (ADM-O1)

Desktop
```
+--------------------------------------------------------------------------+
| Orders                                                [ Export CSV ] (P2)|
| [ Order no. or email Q ]  Status [Paid v]  Date [Last 7 days v]          |
| Quick tabs: All | Paid (3) | Packed | Shipped | Delivered | Cancelled     |
+----------+-------------+------------------+---------+----------+---------+
| Order    | Date        | Customer         | Items   | Total    | Status  |
| EV-100234| 6 Dec 14:02 | a@b.com          | 2       | 3,897    | Paid    |
| EV-100233| 6 Dec 11:40 | guest c@d.com    | 1       | 2,598    | Packed  |
+----------+-------------+------------------+---------+----------+---------+
| < 1 [2] >                                                                |
+--------------------------------------------------------------------------+
```
- Default view: Paid orders oldest first (the fulfilment queue). Pending orders (unpaid, not yet expired) are listed only under All or Pending so they are not packed by mistake.
- Search by order number or customer email (exact or prefix). Filters and tabs in the URL.
- Mobile: order cards with status badge, total, date; [ Mark packed ] quick action on Paid cards.
- States: loading skeleton rows; empty "No orders match" or "No orders yet"; error Retry.

---
## 6. Order detail and status workflow (ADM-O2, O3, O4, O5)

Desktop
```
+--------------------------------------------------------------------------+
| < Orders   EV-100234   [Paid]                  Actions: [ Mark as packed ]|
|                                                         [ Cancel order ]  |
+--------------------------------------+-----------------------------------+
| Items                                | Customer                          |
| {im} Linen Shirt Sage/M  LS-SAG-M    |  Anika S.  a@b.com  +91 98...     |
|      Rs 2,499 x 1                    |  Guest order / Account order      |
| {im} Cotton Tee ...                  | Ship to                           |
| Subtotal              Rs 3,798       |  Anika S., line 1, Pune 411001    |
| Shipping                 Rs 99       |  Standard                         |
| Total (GST incl.)      Rs 3,897      |  [ Copy address ]                 |
|                                      | Payment                           |
| History                              |  Paid by card ****4242            |
| 6 Dec 14:05 Paid (Stripe webhook)    |  Stripe ref pi_... [ Open in      |
| 6 Dec 14:02 Order placed (Pending)   |  Stripe >]                        |
| 7 Dec 09:10 Packed by Anika (admin)  |  Refund: none                     |
+--------------------------------------+-----------------------------------+
```
Status workflow (summary; the authoritative state machine and side effects are in `API_SPEC.md` section 4):

| From | To | Who and how |
|---|---|---|
| Pending | Paid | System only, via verified Stripe webhook. Never a button |
| Pending | Cancelled | System (hold expired) or admin |
| Paid | Packed | Admin button |
| Packed | Shipped | Admin button; requires carrier and tracking number (ADM-O4) |
| Shipped | Delivered | Admin button (carrier integration is out of MVP) |
| Paid, Packed | Cancelled | Admin, with refund (ADM-O5) |

- The action area shows only valid next actions for the current status; the api rejects anything else with a clear error even if the UI is bypassed.
- **Mark as shipped** opens a dialog: Carrier (select plus other), Tracking number, optional tracking URL, [ Mark shipped and email customer ]. The customer email uses the shipped template.
- **Cancel order** opens a confirm dialog: reason (required select plus note), checkbox defaults on "Restore stock" and "Refund Rs 3,897 to the original payment method"; the refund is created in Stripe, the order shows "Refund pending" until the webhook confirms. Refund failure leaves the order Cancelled with a visible warning and a [ Retry refund ] button; it is never silent.
- Every transition writes a history entry (time, actor, from, to, note). History is append-only.
- Delivered orders show no further actions; returns and partial refunds are handled manually in Stripe in the MVP (`DECISIONS.md`).
- Mobile: single column; actions in a sticky bottom bar; address has tap-to-copy and phone has tap-to-call.
- States: loading skeleton; 404 for unknown order; action in progress disables all action buttons (prevents double submit); conflict (someone else changed the status) shows "This order was updated. Reload" and refreshes.

---
## 7. Dashboard (ADM-O7, P2, not in MVP build)
Reserved layout: stat cards (orders today, revenue today, orders to pack), low-stock list (variants at 5 or fewer), latest orders. Skipped until after launch.

---
## Admin-wide rules
- Every destructive or customer-visible action has a confirm dialog naming the target and consequence; destructive buttons use the destructive style and are never the default focus.
- Every form shows field-level errors from the api, an error summary, and keeps typed values on failure.
- Tables: sticky header, keyboard-navigable row actions, column sort with `aria-sort`, no information only in color.
- Concurrency: edits carry an `updatedAt` version; stale saves return a conflict and prompt to reload.
- Admin changes to a product trigger storefront revalidation on Vercel (`ARCHITECTURE.md`); the form shows "Live on the store" once the revalidate call succeeds, or a warning if it failed (page will refresh within the cache window).
- Audit trail records admin user, action, entity, before and after summary, time; viewable later (not in MVP UI).
