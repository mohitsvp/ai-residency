# Everloom Storefront Wireframes (TODO 0.4)

Mobile (360px) first, then desktop (1280px). Components named as in `COMPONENTS.md`; tokens from `design-tokens.css`.
Legend: `[ ]` button/input, `( )` radio/swatch, `{img}` image, `***` rating, `~~~` skeleton, `>` link/chevron.
Rendering note (Vercel + Render): catalog pages are ISR-cached on Vercel, so they render even if the api is waking. Any live api call (cart, search suggestions, stock) shows a skeleton and, after 8s, an error state with Retry.

---
## Global: Header and Footer

Mobile header (sticky, 56px)
```
+------------------------------------+
| [=]     EVERLOOM        [Q]  [A] [C2]|   = menu, Q search, A account, C cart + count
+------------------------------------+
```
Search icon expands a full-width search bar under the header.

Desktop header (sticky, 72px)
```
+----------------------------------------------------------------------------------+
| EVERLOOM   New  Women  Men  Essentials  Fabrics        [ Search products   Q ] A C2|
+----------------------------------------------------------------------------------+
```
Account menu: Sign in / Create account (guest) or Orders, Account, Sign out (signed in), Admin (admin role).

Mobile nav drawer (left, focus trapped)
```
+--------------------+
| X  EVERLOOM        |
| New Arrivals     > |
| The Essentials   > |
| Fabrics We Love  > |
| Categories       v |
|   Tops             |
|   Bottoms          |
|   Outerwear        |
| ------------------ |
| Sign in            |
| Orders             |
+--------------------+
```

Footer (dark surface variant: charcoal bg, off-white text 12.6:1, terracotta links use `#F6F1EA` underlined, focus ring off-white)
```
Mobile (accordions)                    Desktop (4 columns + bar)
+------------------------+             +------------------------------------------------+
| Shop              +    |             | EVERLOOM   Shop      Help        Company       |
| Help              +    |             | tagline    New       Shipping    About         |
| Company           +    |             |            Essentials Returns    Privacy       |
| Email signup [____][>] |             |            Fabrics   Contact     Terms         |
| (c) Everloom           |             | [Email signup ______ ][Join]   (c) Everloom    |
+------------------------+             +------------------------------------------------+
```

---
## 1. Home (HP-1 to HP-5)

Mobile
```
+------------------------------------+
| header                             |
+------------------------------------+
| {hero image 360x440}               |
|  Honest fabrics.                   |  Playfair H1
|  Made to last.                     |
|  [ Shop new arrivals ]             |  primary button
+------------------------------------+
| New Arrivals              See all >|
| {card}{card}{card}  <- swipe row   |  horizontal scroll, 2.3 cards visible
+------------------------------------+
| The Essentials            See all >|
| {card}{card}{card}                 |
+------------------------------------+
| Fabrics We Love                    |
| {linen tile}   {cotton tile}       |  2-col collection tiles
| {wool tile}    {tencel tile}       |
+------------------------------------+
| Loved by You  (P1)                 |
| *****  "Soft after one wash..."    |  review strip, swipe
|  - Anika, Linen Shirt              |
+------------------------------------+
| Why Everloom: Fabric | Fit | Care  |  3 icon+text value props
+------------------------------------+
| footer                             |
+------------------------------------+
```
Desktop: hero full-bleed 560px with left-aligned copy; product rows show 4 cards with arrows; Fabrics tiles 4 across; reviews 3 across.
States: loading = hero image blur placeholder + card skeleton rows; empty section (no featured) = section hidden; error in a section = that section shows "Could not load. Retry" while the rest renders.

---
## 2. Collection and Category page (NAV-1, NAV-2, NAV-3, NAV-5)
Same layout as the PLP below, with a header block above the grid.

Mobile
```
+------------------------------------+
| Home > Collections > The Essentials|  breadcrumbs (P1), truncate middle
| The Essentials                     |  H1
| Everyday pieces in honest fabrics. |  intro, max 2 lines + "Read more"
| 48 items                           |
| [ Filter ]            [ Sort v ]   |  see PLP
| ...grid...                         |
+------------------------------------+
```
Categories (`/categories/[slug]`) show the same page with sub-category chips under the intro. A product has one category and many collections.

---
## 3. Product listing page with filters (PLP-1 to PLP-5, FIL-1 to FIL-6)

Mobile
```
+------------------------------------+
| header                             |
| Home > Women > Tops                |
| Tops                          48   |
| [ Filter (2) ]       [ Sort: New v]|  sticky below header
| (Linen x) (M x)  Clear all         |  active chips (FIL-3), wrap
| +----------+  +----------+         |
| | {img}    |  | {img}    |         |  2 columns, 4:5 images
| | NEW      |  | SOLD OUT |         |
| | Linen Shirt Cotton Tee|         |
| | Rs 2,499  |  | Rs 1,299 |         |
| | ***** (42)|  | ****. (18)|        |
| | (o)(o)(o) |  | (o)(o)   |         |  swatches, max 4 then +N
| +----------+  +----------+         |
| ...24 per page...                  |
| < 1 [2] 3 ... 8 >                  |
| Showing 25 to 48 of 187            |
+------------------------------------+
```
Filter bottom sheet (FIL-6), opens from [ Filter ]
```
+------------------------------------+
|        ---- handle ----            |
| Filters                      Clear |
| Size       [XS][S][M][L][XL]       |
| Color      (o)(o)(o)(o)(o)         |
| Price      Rs[ 500 ] - Rs[ 4000 ]  |
|            |----o=========o---|    |
| Fabric   [x] Linen [ ] Cotton ...  |
| Fit      [ ] Regular [ ] Relaxed   |
|                                    |
| [ Show 63 results ]                |  Apply button, sticky
+------------------------------------+
```
Sort sheet options: Newest, Price low to high, Price high to low, Top rated.

Desktop
```
+--------------------------------------------------------------------------+
| header                                                                   |
| Home > Women > Tops                                                      |
| Tops (187)                                           Sort: [ Newest v ]  |
+----------------+---------------------------------------------------------+
| FILTERS  Clear | (Linen x) (M x) Clear all                               |
| Size           | +-------+ +-------+ +-------+ +-------+                 |
| [XS][S][M]..   | | card  | | card  | | card  | | card  |  4 columns      |
| Color          | +-------+ +-------+ +-------+ +-------+                 |
| (o)(o)(o)      | +-------+ +-------+ +-------+ +-------+                 |
| Price          |                                                         |
| [500]-[4000]   |           < 1 [2] 3 ... 8 >   Showing 25 to 48 of 187   |
| Fabric  v      |                                                         |
| Fit     v      |                                                         |
+----------------+---------------------------------------------------------+
```
Desktop filters are a left sidebar (260px) applied instantly. Tablet: 3 columns, sidebar becomes the sheet.
Behavior: filter and sort state lives in the URL (`?size=M&fabric=linen&sort=price_asc&page=2`), back button restores it (FIL-4). Option counts (FIL-5) are P2.
States: loading = 24 skeleton cards (reserved 4:5 ratio, no layout shift); empty = "No pieces match these filters" + [ Clear filters ]; error = "Could not load products" + [ Retry ]; sold out = dimmed image + SOLD OUT badge, still linkable (PLP-5).

---
## 4. Product detail page (PDP-1 to PDP-10)

Mobile
```
+------------------------------------+
| header                             |
| Home > Tops > Linen Shirt          |
| +--------------------------------+ |
| |                                | |
| |    {main image 360x450}        | |  swipe, dots below
| |                                | |
| +--------------------------------+ |
|   o o o o o          Photo: Name   |  credit line (small, muted)
| Linen Shirt                        |  H1
| ***** 4.6 (42 reviews)  > jump     |
| Rs 2,499   Rs 3,199 (was)          |
| Color: Sage                        |
| (o)(o)(o)(o)                       |
| Size                  Size guide > |
| [XS][S][M][L][XL]                  |  unavailable = struck through
| In stock - ships in 2 days         |  availability message
| [ Add to cart ]                    |  disabled until valid variant
+------------------------------------+
| v Description                      |  accordions
| v Fabric: 100% European linen      |
| v Fit notes                        |
| v Care instructions                |
| v Shipping and returns (30 days)   |
+------------------------------------+
| Reviews (42)    Sort: [Newest v]   |
| 4.6 *****   5 ====== 30            |
|             4 ===    8             |
| ...                                |
| [ Write a review ]                 |
| review item, review item           |
| [ Show more ]                      |
+------------------------------------+
| You may also like (P1)             |
| {card}{card}{card}                 |
+------------------------------------+
| sticky bar: Rs 2,499 [Add to cart] |  appears after scrolling past the button
+------------------------------------+
```
Desktop
```
+--------------------------------------------------------------------------+
| Home > Tops > Linen Shirt                                                |
+--------------------------------+-----------------------------------------+
| thumbs | {main image, hover zoom}| Linen Shirt                            |
| {t1}   |                         | ***** 4.6 (42)                         |
| {t2}   |                         | Rs 2,499  Rs 3,199                     |
| {t3}   |                         | Color: Sage  (o)(o)(o)(o)              |
| {t4}   |                         | Size  [XS][S][M][L][XL]  Size guide >  |
|        |  Photo: Name            | Qty [-] 1 [+]                          |
|        |                         | [ Add to cart ]                        |
|        |                         | In stock | Free shipping over Rs 1,999 |
|        |                         | accordions: Description, Fabric, Fit,  |
|        |                         | Care, Shipping and returns             |
+--------------------------------+-----------------------------------------+
| Reviews: summary left, list right, [Write a review]                      |
| You may also like: 4 cards                                               |
+--------------------------------------------------------------------------+
```
Interactions: choosing color swaps the gallery to that color's images; price, stock and availability update instantly from preloaded variant data; Add to cart success opens the mini-cart drawer (CRT-4) and focus moves into it; failure shows a toast with the reason (e.g. only 2 left).
Size guide: modal with a measurements table (P1).
Review form: only visible when signed in; unauthenticated users see "Sign in to review"; after 6.5, only delivered-order buyers. Verified buyer badge on items.
States: loading = gallery skeleton + text lines; product not found = 404 page with search and popular categories; archived product = 404; all variants out of stock = "Sold out" button disabled, optional "Notify me" deferred; error = Retry. SEO (PDP-10): unique `<title>`, meta description, Open Graph image, schema.org `Product` with offers and aggregateRating in the server-rendered HTML.

---
## 5. Search (SRC-1 to SRC-6)

Header search with suggestions (P1), mobile full-width bar
```
+------------------------------------+
| [<] [ linen shi          x ]       |
| Suggestions                        |
| {thumb} Linen Shirt      Rs 2,499  |  top 5, listbox, arrows + Enter
| {thumb} Linen Shirt Dress ...      |
| See all results for "linen shi" >  |
+------------------------------------+
```
Empty query focus shows popular categories and recent searches (local).

Results page `/search?q=linen`
```
Mobile                                   Desktop
+---------------------------------+      +---------------------------------------------+
| Results for "linen"         24  |      | Results for "linen" (24)   Sort: [Newest v] |
| [ Filter ]        [ Sort v ]    |      | filters sidebar | 4-column grid             |
| grid (same as PLP)              |      +---------------------------------------------+
+---------------------------------+
```
Same filters, sort, chips, pagination and URL state as the PLP. Matches highlight nothing (keep simple); results rank by relevance by default with sort override.

Empty state
```
+------------------------------------+
|        (search icon)               |
| No results for "linenn"            |
| Check spelling or try a broader    |
| word like "shirt" or "linen".      |
| [ Search ______ ]                  |
| Popular categories                 |
| (Tops) (Bottoms) (Outerwear) (New) |
| New arrivals: {card}{card}         |
+------------------------------------+
```
States: loading = skeleton grid; error = Retry (search is a live api call, not cached); query shorter than 2 chars = hint, no request.

---
## 6. Cart and mini-cart (CRT-1 to CRT-4)

Mini-cart drawer (right on desktop 400px, near full-width on mobile), opens after Add to cart
```
+------------------------------------+
| Your cart (2)                  [X] |
| +----+ Linen Shirt                 |
| |{im}| Sage / M                    |
| +----+ [-] 1 [+]        Rs 2,499   |
|        Remove                      |
| ---------------------------------- |
| +----+ Cotton Tee ...              |
| ---------------------------------- |
| Free shipping: add Rs 300 more     |  progress bar to Rs 1,999
| Subtotal                 Rs 3,798  |
| Shipping and tax at checkout       |
| [ Checkout ]                       |
| View cart                          |
+------------------------------------+
```
Cart page `/cart`

Mobile
```
+------------------------------------+
| Shopping cart                      |
| +----+ Linen Shirt          Rs 2,499|
| |{im}| Sage / M                    |
| +----+ [-] 1 [+]     Remove        |
|        Only 2 left  (warning)      |  stock re-validated (CRT-3)
| ---------------------------------- |
| Order summary                      |
| Subtotal                 Rs 3,798  |
| Shipping       Flat Rs 99 / Free   |
| Total (incl. tax est.)   Rs 3,897  |
| [ Checkout ]                       |  sticky bottom bar on mobile
| Continue shopping                  |
+------------------------------------+
```
Desktop: two columns, items left (8/12), sticky order summary right (4/12).
Sign-in nudge for guests: "Have an account? Sign in" (cart merges, CRT-2); guests can proceed directly to checkout (CHK-1).
States: empty = "Your cart is empty" + [ Continue shopping ] + New arrivals; loading = line skeletons; item became unavailable = line flagged "No longer available", Checkout disabled until removed; quantity above stock = clamp with inline message; error = Retry, cart contents kept in the browser for guests.

---
## Cross-cutting rules for all storefront screens
- 44px minimum tap targets; focus order follows visual order; skip-to-content link first on every page
- One H1 per page; landmarks: header, nav, main, footer
- Images: explicit width and height or aspect ratio (no layout shift); above-the-fold hero and first PDP image priority-loaded; others lazy
- Prices always via the INR formatter; compare-at announced as "was"
- No pop-ups on first load; email signup lives in the footer (voice: calm, no pressure tactics)
- Toasts for add to cart failure, remove item undo (5s), generic errors
