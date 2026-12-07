# Everloom Analytics, SEO and Accessibility Specs (TODO 0.11)

Sources: PRD s4 (success metrics), s8 (non-functional), s12 (analytics). Analytics vendor: Google Analytics 4. Related: `SITEMAP_URLS.md`, `DESIGN_TOKENS.md`, `COMPONENTS.md`, `API_SPEC.md`.

---
# Part 1. Analytics event spec (Google Analytics 4)

Decision: **Google Analytics 4** (`DECISIONS.md`). Implemented with `gtag.js` on the web app, plus the **GA4 Measurement Protocol** from the Render api for payment events.

## 1.1 Principles
- **One wrapper:** `track(name, params)` in `apps/web` (and `trackServer()` in `apps/api`). No component calls `gtag` directly, so names and parameters stay consistent and PII is filtered in one place.
- **GA4 recommended names first.** Where GA4 has a standard e-commerce event we use its name and item schema so built-in reports and funnels work; custom events only where nothing fits.
- **Money events come from the server.** `purchase` and `payment_failed` are sent by the api from the verified Stripe webhook through the Measurement Protocol, once per order, never from the browser redirect. The order database remains the source of truth for revenue; GA numbers are for behavior and funnels and are reconciled against orders (item 8.10).
- **Consent Mode v2:** the gtag snippet loads with all consent signals set to `denied` by default (`analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`). The cookie notice (item 8.7) updates `analytics_storage` to `granted` on accept. No ads are run in the MVP, so the `ad_*` signals stay denied. Before consent GA4 sends only cookieless pings; no `client_id` cookie is set.
- **No PII, ever:** no email, name, phone, address, order contact details or review text in any parameter. `user_id` is an opaque hash of the internal ID (set only after login and consent). Search text is allowed (`search_term`, truncated to 100 chars) because it is not linked to identity; if a term looks like an email or phone number, drop it.
- **Units:** GA4 money is in **rupees as a decimal** (`2499.00`), `currency: "INR"`. Internal values are paise; the wrapper converts at the boundary (`paise / 100`).
- **Admin pages load no GA tag** (only Sentry), and `/checkout` pages load it like any other.

## 1.2 Items schema (used by e-commerce events)
```
items: [{
  item_id: <variant SKU>,        item_name: <product name>,
  item_category: <category name>, item_category2: <collection, optional>,
  item_variant: "Sage / M",       price: 2499.00,  quantity: 1,
  item_list_id: <collection or category slug>, item_list_name: <list name>, index: <position>
}]
```
SKU is the `item_id` so GA reports tie directly to the catalog and admin SKUs.

## 1.3 Events (PRD s12 mapped to GA4)
| PRD event | GA4 event | Type | Fired when | Source | Parameters |
|---|---|---|---|---|---|
| page view | `page_view` | Automatic, sent manually | Each route change after render (config `send_page_view: false` to avoid doubles) | web | `page_location`, `page_title`, `page_type` (custom) |
| search performed | `search` | Recommended | Results load for a submitted query (Enter, button, suggestion click) | web | `search_term`, `result_count` (custom), `source` (header, suggestion, empty_state) |
| filter applied | `filter_applied` | Custom | A filter or sort changes and results refresh | web | `list_type`, `list_slug`, `filter_type` (size, color, price, fabric, fit, sort), `filter_value`, `active_filter_count` |
| product viewed | `view_item` | Recommended | PDP loaded with a valid product (once per view) | web | `currency`, `value`, `items[1]` (+ `in_stock` custom) |
| add to cart | `add_to_cart` | Recommended | The api confirms an add | web | `currency`, `value`, `items[1]` |
| checkout started | `begin_checkout` | Recommended | `/checkout` loaded with a non-empty cart (once per cart per session) | web | `currency`, `value`, `items[]`, `is_guest` (custom) |
| payment succeeded | `purchase` | Recommended | Stripe webhook marks the order Paid | **api (Measurement Protocol)** | `transaction_id` (= order number), `value`, `tax`, `shipping`, `currency`, `items[]`, `is_guest` |
| payment failed | `payment_failed` | Custom | Webhook reports failure, or the hold expires unpaid | **api (Measurement Protocol)** | `transaction_id`, `value`, `reason_category` (declined, insufficient_funds, authentication_failed, expired_card, other, abandoned) |
| review submitted | `review_submitted` | Custom | The api accepts a review | web | `item_id`, `rating`, `is_verified` |
| sign-up completed | `sign_up` | Recommended | Account creation succeeds (not form view) | web (after api 201; Google flow on callback return) | `method` (email, google) |

### Supporting events
| GA4 event | Fired when | Source | Parameters | Used for |
|---|---|---|---|---|
| `view_item_list` | A PLP or search grid renders | web | `item_list_id`, `item_list_name`, `items[]` (first 24) | list-to-product funnel |
| `select_item` | A product card is clicked | web | `item_list_id`, `items[1]` | click-through by list |
| `view_cart` | `/cart` or the mini-cart opens | web | `value`, `items[]` | funnel step |
| `remove_from_cart` | A line is removed | web | `value`, `items[1]` | abandonment reasons |
| `add_shipping_info` | Shipping section completed | web | `value`, `shipping_tier` | checkout drop-off |
| `add_payment_info` | Payment element completed and Pay pressed | web | `value`, `payment_type` | checkout drop-off |
| `login` | Sign-in succeeds | web | `method` | returning customers |
| `filter_cleared` | Clear-all or chip removal | web | `list_type`, `removed` | filter UX |
| `search_no_results` | A search returns zero results | web | `search_term` | merchandising gaps |
| `error_shown` | A user-facing error state appears | web | `area`, `code` | reliability |
| `web_vitals` | LCP, CLS, INP measured (once per page view) | web | `metric_name`, `metric_value`, `page_type`, `rating` | LCP target on PDP |

## 1.4 Server-side events (Measurement Protocol)
- **Linking to the browser session:** at order creation the browser sends `analytics: { client_id, session_id, consent }` (read from the `_ga` cookies through `gtag('get', ...)`); the api stores `gaClientId` and `gaSessionId` on the order (`DATA_MODEL.md`) only when `consent = granted`.
- **On webhook success/failure** the api posts to `https://www.google-analytics.com/mp/collect?measurement_id=...&api_secret=...` using that `client_id` and `session_id` so the purchase attributes to the right session and source. `engagement_time_msec: 1` is included so the event appears in reports.
- **No consent or no stored client ID:** the event is not sent to GA (no anonymous fabricated IDs). Revenue is still counted in the database; the GA purchase count may therefore be lower than real orders, which is expected and documented in reports.
- **Deduplication:** the api sends `purchase` exactly once per order, guarded by a `purchaseEventSentAt` check in the same transaction as the Paid transition. Never also send `purchase` from the browser.
- **Secrets:** `GA_API_SECRET` lives only in Render env vars. `NEXT_PUBLIC_GA_MEASUREMENT_ID` (public by design) lives in Vercel env vars. Separate GA4 data streams for production and staging so test traffic never pollutes reports.
- **Testing:** validate payloads against `/debug/mp/collect` in CI or staging; inspect browser events in GA4 DebugView.

## 1.5 GA4 property configuration (one-time, item 8.6)
| Setting | Value |
|---|---|
| Data streams | Web stream for `everloom.in` (production) and a separate stream for staging |
| Enhanced measurement | On, except page views by history change (we send them manually) and site search (we send `search`) |
| Data retention | 14 months for event data |
| Key events | `purchase`, `begin_checkout`, `add_to_cart`, `sign_up` |
| Custom dimensions (event-scoped) | `page_type`, `filter_type`, `filter_value`, `list_type`, `is_guest`, `reason_category`, `source`, `rating`, `in_stock`, `error_code` |
| Custom metrics | `result_count`, `metric_value` (web vitals) |
| Referral exclusions | Stripe's payment domains, the Google sign-in domain, so returns don't start new sessions |
| Cross-domain | None needed if Stripe's Payment Element stays embedded; if hosted Checkout is used, add the Stripe domain and verify sessions persist |
| Access | Owner and an analyst role; no shared logins |
Event-scoped custom dimensions are limited (50 on standard properties), so register only the ones listed.

## 1.6 Funnel and metric mapping (PRD s4)
| Metric | GA4 definition | Target |
|---|---|---|
| Visitor-to-purchase conversion | Key event rate for `purchase` (sessions with purchase / sessions) | 1.5% or higher; cross-check with orders table |
| Checkout completion | Funnel exploration: `begin_checkout` to `purchase` | 60% or higher |
| Cart abandonment | 1 minus (`purchase` / `add_to_cart`) over sessions | below 70% |
| Payment success rate | `purchase` / (`purchase` + `payment_failed` excluding `declined`) | 98% or higher; authoritative number from Stripe and orders |
| LCP on PDP (mobile) | `web_vitals` where `metric_name = LCP`, `page_type = pdp`, mobile | under 2.5 s (75th percentile); also Vercel and Lighthouse |
| Funnel | `view_item_list` -> `view_item` -> `add_to_cart` -> `begin_checkout` -> `purchase` | |

## 1.7 Implementation notes
- Load `gtag.js` with `next/script` (`afterInteractive`) from one root layout component, after the consent default is set; skip entirely on `/admin`.
- Fire `page_view` from one place (a client component watching route changes), never from individual pages.
- Deduplicate: `begin_checkout` once per cart per session; `view_item` not repeated on variant or color change.
- Events are fire-and-forget, must never block navigation or throw into UI code, and are dropped silently while consent is denied (except consent-mode pings).
- Tests: unit tests for the wrapper (rounding paise to rupees, PII-key stripping, consent gating); a Playwright test that stubs `gtag` and asserts the core events and parameters along the guest purchase flow (item 8.6); an api test that `purchase` is sent once for a replayed webhook.

---
# Part 2. SEO checklist

## 2.1 Per-page metadata
| Page type | Title pattern (max 60 chars) | Meta description (max 155) | Structured data |
|---|---|---|---|
| Home | `Everloom | Everyday essentials in honest fabrics` | Brand promise sentence | `Organization`, `WebSite` with `SearchAction` (`/search?q={q}`) |
| Collection and category | `{Name} | Everloom` (page 2+: `{Name}, page 2 | Everloom`) | Collection intro text, trimmed | `BreadcrumbList`, `ItemList` of first page products |
| PDP | `{Product name}, {fabric} | Everloom` | Written from description: fabric, fit, key benefit | `Product` with `name`, `image[]`, `description`, `sku`, `brand`, `offers` (`price` in rupees as decimal string, `priceCurrency: INR`, `availability` mapped from stock, `url`), `aggregateRating` only when `ratingCount >= 1`, `review` (up to 5), plus `BreadcrumbList` |
| Info pages | `{Page} | Everloom` | First paragraph | `BreadcrumbList` (and `FAQPage` only if real FAQ content) |
| Search, cart, checkout, account, auth, admin | Plain titles | none | none; `noindex` |
Admin overrides (`seoTitle`, `seoDescription`) win over generated defaults; length checked in admin form.

## 2.2 Checklist
**Crawlability and indexing**
- [ ] `robots.txt` blocks `/admin`, `/account`, `/checkout`, `/cart`, `/search`, `/api`, `/_internal`; lists the sitemap
- [ ] `sitemap.xml` has Active products, collections, categories and info pages with `lastmod`; excludes Draft, Archived and private routes
- [ ] Canonical tag on every indexable page (absolute, HTTPS, no trailing slash, no tracking params)
- [ ] Filtered, sorted and search URLs: `noindex,follow`, canonical to the unfiltered page; pagination page N self-canonical
- [ ] Archived or removed product returns 404 (410 when permanently deleted); renamed slug returns 308
- [ ] One URL per product (`/products/[slug]`); no duplicate content across collections
- [ ] Preview deployments carry `noindex` (via env check) so they never compete with production
**On-page**
- [ ] Unique `<title>` and meta description on each indexable page, within length limits
- [ ] Exactly one `<h1>` per page matching the page subject; logical heading order
- [ ] Open Graph (`og:title`, `og:description`, `og:image` 1200x630 or primary product image, `og:url`, `og:type` = `product` on PDP, `og:site_name`) and Twitter card `summary_large_image`
- [ ] Descriptive image `alt` text on every product image (required in admin before Active); decorative images use empty alt
- [ ] Internal links use real `<a href>`, with descriptive anchor text; breadcrumbs link up the hierarchy
- [ ] `lang="en-IN"` on `<html>`; viewport meta set; favicon and touch icons
**Structured data**
- [ ] Product JSON-LD present in the server-rendered HTML and valid in Google Rich Results Test; price and availability match visible page values
- [ ] BreadcrumbList on PLP and PDP; Organization and WebSite on home
- [ ] No `aggregateRating` when there are zero reviews; only visible, real reviews included
**Performance as SEO**
- [ ] LCP under 2.5 s on mobile product pages; CLS under 0.1; INP under 200 ms
- [ ] Hero and first PDP image use `priority`; other images lazy; sizes and `srcset` set; modern formats (AVIF or WebP) through the Next image optimizer; Unsplash host allow-listed
- [ ] Fonts: `font-display: swap`, subset, only needed weights, preloaded for the heading and body regular
- [ ] Catalog pages served from the Vercel cache (ISR); verified with the Render api cold or down
**Social and local**
- [ ] Share preview checked for a product, collection, and home page in a link-preview tool
- [ ] Google Search Console and Bing Webmaster verified after launch; sitemap submitted (item 8.4)
**Content**
- [ ] Product copy written by humans, includes fabric, fit and care; no duplicated manufacturer text across products
- [ ] Info pages for shipping, returns (30 days), size guide, about and contact exist before launch

---
# Part 3. Accessibility checklist (WCAG 2.1 AA)

Applies to storefront, account and admin. Tokens and contrast values: `DESIGN_TOKENS.md`. Component rules: `COMPONENTS.md`.

## 3.1 Perceivable
- [ ] Text contrast at least 4.5:1 (3:1 for large text and UI components); only the AA-safe accent and secondary tokens are used for text and controls
- [ ] Non-text contrast: input borders, focus ring, icons that carry meaning at least 3:1
- [ ] Every informative image has alt text; product images use admin-provided alt; decorative images `alt=""`
- [ ] No information by color alone: status badges, swatch selection, sizes unavailable, error fields all have text or icon plus shape change
- [ ] Text resizes to 200% and reflows at 320 CSS px width with no horizontal scroll (except data tables, which scroll inside a labelled container) and no loss of content
- [ ] Body text at least 16px on mobile; line height at least 1.5; no text in images
- [ ] Motion: respects `prefers-reduced-motion`; no auto-playing carousels; any carousel has controls and pause
- [ ] Video or audio, if added later, has captions

## 3.2 Operable
- [ ] Everything works with a keyboard only; no keyboard traps; order follows visual order
- [ ] Visible focus on every interactive element (`:focus-visible`, 2px accent ring with offset, also on dark footer variant using off-white)
- [ ] Skip-to-content link first on every page; landmarks `header`, `nav`, `main`, `footer`; page-level heading structure with one H1
- [ ] Menus, drawers, modals, bottom sheets: focus moves in, is trapped, Esc closes, focus returns to the trigger
- [ ] Touch targets at least 44x44 CSS px (admin desktop allows 36px with at least 8px spacing)
- [ ] Gallery, swatches, size selector, quantity stepper, star input, filters, pagination, data table sorting: operable by keyboard with the expected keys (arrows for radio-like groups)
- [ ] Drag-and-drop reordering in admin has a non-drag alternative (move up and down buttons)
- [ ] Time limits: the 30-minute stock hold is shown and explained; no unexpected session timeouts; session expiry preserves entered data where possible

## 3.3 Understandable
- [ ] Every form control has a visible label (placeholders are not labels); required fields marked in text; `autocomplete` tokens set (email, name, tel, street-address, postal-code, current-password, new-password)
- [ ] Errors: identified in text, linked to the field with `aria-describedby`, announced (`role="alert"` summary or live region), focus moves to the first error on submit; typed data preserved
- [ ] Clear instructions for password rules, PIN code format, review length counter
- [ ] Consistent navigation and component behavior across storefront, account and admin
- [ ] Plain language on errors and policies; no hype or pressure copy (brand voice)
- [ ] Destructive or financial actions have confirmation (cancel order, refund, delete)

## 3.4 Robust
- [ ] Valid, semantic HTML first; ARIA only where native elements can't express the pattern
- [ ] Custom widgets follow ARIA authoring practices: dialog (`aria-modal`, labelled), combobox/listbox for search suggestions, radio group for sizes and colors, `aria-current` for page and step, `aria-sort` on tables, `aria-live="polite"` for cart count and toasts, `aria-busy` during async submits
- [ ] Status changes (item added, filter results count, stock message) announced without moving focus
- [ ] Price strikethrough has an accessible "was" text; star ratings have text alternatives ("4.6 out of 5 from 42 reviews")
- [ ] Order status timeline is an ordered list with the current step marked
- [ ] Stripe Payment Element used as provided (its fields are accessible); the surrounding labels and errors are ours

## 3.5 How and when to verify
| When | Check |
|---|---|
| Every pull request | ESLint `jsx-a11y` rules; component tests with `jest-axe` or Playwright axe on key states |
| Each phase's Definition of Done | Keyboard-only pass of the new screens; zoom 200%; mobile 360px reflow |
| Phase 8 (item 8.3) | Full audit: axe on all page types, manual screen reader pass (NVDA with Firefox or Chrome, VoiceOver on iOS Safari and macOS) of the five key flows, color-contrast spot checks, reduced-motion check; Lighthouse accessibility 90 or higher |
| Known risk | Third-party embeds (Stripe) and Unsplash images with missing alt: alt is supplied by admin, never by the source |
Record issues in a tracked list with severity; no critical or serious accessibility defects at launch.

---
## Open items from this spec
1. Create the GA4 property and data streams (production and staging) and get the Measurement ID and API secret (item 8.6; needed earlier for staging in Phase 2 if you want funnel data during testing).
2. Confirm cookie consent behavior with the legal pages (item 8.7), including India's DPDP Act obligations and any EU visitors.
3. Write real meta descriptions for the info pages and collections once copy exists.
