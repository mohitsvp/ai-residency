# Everloom MVP: Todo List

Source: `Everloom E-commerce Platform Product Requirements Document.md` (v1.0).
Work top to bottom, one item at a time. Priorities: **P0** must ship, **P1** should ship, **P2** nice to have.
Every phase ends with a Definition of Done check (PRD s14): works on mobile and desktop; loading, empty and error states; server-side validation; at least one automated test; keyboard accessible; reviewed and merged; analytics events in place.

---

## Phase 0: Design (start here)

- [x] 0.1 Resolve blocking open questions (PRD s17): launch market and currency, payment provider (Stripe vs Razorpay), shipping policy and free-shipping threshold, guest checkout account behavior, return window
- [x] 0.2 Design tokens: palette (off-white `#F6F1EA`, charcoal `#2B2B2B`, terracotta `#C46A4A`, sage `#9CAF88`), type scale (Playfair Display headings, Inter body), spacing, radii, shadows, focus ring. Check contrast for WCAG AA
- [x] 0.3 Component inventory: buttons, inputs, selects, swatches, product card, chips, modal, slide-up panel, drawer, toast, breadcrumbs, pagination, skeleton loaders, empty and error states
- [x] 0.4 Storefront wireframes, mobile (360px) first then desktop: Home, category/collection page, PLP with filter panel, PDP (gallery, selectors, reviews), search results and empty state, cart and mini-cart
- [x] 0.5 Checkout wireframes: address and shipping, payment, success page, failure page with retry, confirmation email
- [x] 0.6 Account wireframes: login, signup, password reset, order history, order detail with status timeline, review form
- [x] 0.7 Admin wireframes: product table, product form (details, variants, images), category/collection management, review moderation, order table, order detail
- [x] 0.8 Sitemap and URL scheme (`/collections/[slug]`, `/categories/[slug]`, `/products/[slug]`, `/search?q=`, `/cart`, `/checkout`, `/account/orders`, `/admin/*`)
- [x] 0.9 Data model and ERD from PRD s10 (User, Category, Collection, Product, ProductVariant, ProductImage, Review, Cart, CartItem, Address, Order, OrderItem, Payment). Rules: money in integer minor units, stock on variant, order item price and name snapshots, archive instead of delete
- [x] 0.10 API and route list, plus order status state machine (Pending, Paid, Packed, Shipped, Delivered, Cancelled) with valid transitions. REST API on the Render backend under `/v1`, described in an OpenAPI file; Next.js page routes on Vercel listed separately
- [x] 0.11 Analytics event spec (PRD s12), SEO checklist (titles, meta, Open Graph, schema.org Product, sitemap, canonical) and accessibility checklist
- [x] 0.12 Design review and sign-off; freeze MVP scope and start a Phase 2 backlog for new ideas
- [x] 0.13 Deployment architecture for Vercel (web) and Render (api): `ARCHITECTURE.md`
- [x] 0.14 Definition of Done check

## Phase 1: Foundation (Sprint 1)

- [ ] 1.1 Scaffold monorepo: `apps/web` (Next.js App Router, TypeScript strict, deploys to Vercel), `apps/api` (Node.js and TypeScript with Fastify, deploys to Render), `packages/shared` (Zod schemas, types, money and status helpers)
- [ ] 1.2 Tailwind CSS and shadcn/ui; load fonts; encode design tokens once for storefront and admin
- [ ] 1.3 ESLint, Prettier, Vitest and Playwright setup
- [ ] 1.4 GitHub Actions CI on every pull request (lint, type-check, tests for web and api)
- [ ] 1.5 PostgreSQL on Render and Prisma schema from 0.9 in `apps/api`, first migration; migrations run on deploy
- [ ] 1.6 Seed script: about 20 products with variants, images (Unsplash URL, alt text, credit), categories, collections, sample reviews, admin user
- [ ] 1.7 Environment handling per platform with `.env.example` in each app: Vercel holds web vars (only `NEXT_PUBLIC_*` is public), Render holds api secrets (DB, Stripe, Resend, session secret); GA4 Measurement ID (public) in web and API secret in api; secrets never reach the browser
- [ ] 1.8 Sentry in web and api; structured JSON logging (pino) in api with request IDs passed from web
- [ ] 1.9 README with documented setup for both apps
- [ ] 1.10 Deployment config: `render.yaml` blueprint (api, Postgres, cron), Vercel project settings and `/api/*` rewrite to the api, `/healthz` endpoint, CORS allow-list
- [ ] 1.11 Definition of Done check

## Phase 2: Catalog pages (Sprint 2)

- [ ] 2.1 Product list and product detail endpoints in `apps/api` with Zod validation, plus a typed API client in `apps/web` (P0)
- [ ] 2.2 Layout: header (logo, nav, search, cart count, account menu), footer, mobile navigation drawer (HP-4, NAV-4) (P0)
- [ ] 2.3 Collection and category navigation and pages at clean URLs; a product belongs to many collections and one category (NAV-1, NAV-2, NAV-5) (P0)
- [ ] 2.4 Breadcrumbs (NAV-3) (P1)
- [ ] 2.5 Home page: hero, New Arrivals, The Essentials, Fabrics We Love from live data (HP-1, HP-2) (P0)
- [ ] 2.6 Home: Loved by You review strip and admin-featured products (HP-3, HP-5) (P1)
- [ ] 2.7 PLP: responsive grid (2/3/4 columns), product card with image, name, price, rating, swatches, pagination of 24 with total count, skeletons, empty state (PLP-1 to PLP-4) (P0)
- [ ] 2.8 PLP: Sold out label on out-of-stock products (PLP-5) (P1)
- [ ] 2.9 PDP image gallery with thumbnails, mobile swipe, desktop zoom; optimized image component with lazy loading; photographer credit line (PDP-1 to PDP-3) (P0)
- [ ] 2.10 PDP color and size selectors with disabled unavailable variants; price and stock update instantly; availability message; Add to cart disabled until a valid variant is chosen (PDP-4, PDP-5) (P0)
- [ ] 2.11 PDP description, fabric composition, fit notes, care instructions (PDP-6) (P0)
- [ ] 2.12 PDP SEO: unique title and description, Open Graph, schema.org Product data (PDP-10) (P0)
- [ ] 2.13 Size guide modal and related products (PDP-8, PDP-9) (P1)
- [ ] 2.14 ISR and caching for key pages with on-demand revalidation when admin edits a product (api calls a signed Vercel revalidate route); verify pages still render during a Render cold start; check LCP under 2.5s on mobile
- [ ] 2.15 Definition of Done check

## Phase 3: Search, filters, sorting (Sprint 3)

- [ ] 3.1 PostgreSQL full-text search with ILIKE fallback over name, description, category, fabric, color (SRC-2, SRC-6) (P0)
- [ ] 3.2 Header search box on all pages and `/search?q=` results page with same filters and sort (SRC-1, SRC-4) (P0)
- [ ] 3.3 Search empty state with suggestions and popular categories (SRC-5) (P0)
- [ ] 3.4 Debounced suggestions dropdown, top 5 (SRC-3) (P1)
- [ ] 3.5 Filters: size, color, price range, fabric, fit (FIL-1) (P0)
- [ ] 3.6 Sorting: newest, price low to high, price high to low, top rated (FIL-2) (P0)
- [ ] 3.7 Active filter chips with clear-all (FIL-3) (P0)
- [ ] 3.8 Filter and sort state in URL query string; back button works (FIL-4) (P0)
- [ ] 3.9 Mobile slide-up filter panel with apply button (FIL-6) (P0)
- [ ] 3.10 Filter option counts based on current results (FIL-5) (P2, optional)
- [ ] 3.11 Definition of Done check

## Phase 4: Authentication and cart (Sprint 4)

- [ ] 4.1 Backend-owned auth in `apps/api`: email/password and Google sign-in, database-backed sessions (AUTH-1) (P0)
- [ ] 4.2 Password hashing (argon2 or bcrypt) and strength rules (AUTH-2) (P0)
- [ ] 4.3 Password reset by emailed expiring link (AUTH-3) (P0)
- [ ] 4.4 Secure session cookie (HttpOnly, Secure, SameSite=Lax) set by the api, served same-origin through the Vercel proxy; logout (AUTH-4) (P0)
- [ ] 4.5 Roles (customer, admin) enforced in api middleware on every admin route; web guards are UX only (AUTH-5) (P0)
- [ ] 4.6 Rate limiting on login, signup, reset (AUTH-6) (P1)
- [ ] 4.7 Login, signup, reset pages with loading, empty and error states
- [ ] 4.8 Cart: add, update quantity, remove, line totals and subtotal; quantity capped at stock (CRT-1, CRT-3) (P0)
- [ ] 4.9 Guest cart persistence (cookie or local storage) and merge into user cart on login (CRT-2) (P0)
- [ ] 4.10 Mini-cart drawer after adding an item (CRT-4) (P1)
- [ ] 4.11 Email verification (AUTH-7) (P2, optional)
- [ ] 4.12 Definition of Done check

## Phase 5: Checkout, payments, orders (Sprint 5)

- [ ] 5.1 Guest and logged-in checkout flow (CHK-1) (P0)
- [ ] 5.2 Shipping address form with validation; saved and reusable addresses for logged-in users (CHK-2) (P0)
- [ ] 5.3 Shipping method: flat rate and free above configurable threshold (CHK-3) (P0)
- [ ] 5.4 Server-side order summary: subtotal, shipping, tax, total (CHK-4) (P0)
- [ ] 5.5 Order creation in a database transaction with stock validation before payment starts (CHK-5) (P0)
- [ ] 5.6 Stripe integration (hosted or embedded); no raw card data in the app (PAY-1) (P0)
- [ ] 5.7 Stripe webhook endpoint on the Render api (not Vercel): signature verified, idempotent, the only way an order becomes Paid (PAY-2) (P0)
- [ ] 5.8 Decrement stock on payment confirmation; Render cron job releases reserved stock for unpaid orders after timeout (PAY-3) (P0)
- [ ] 5.9 Success page, failure page with retry, confirmation email via Resend (PAY-4) (P0)
- [ ] 5.10 Double-submit protection on the pay button (PAY-5) (P0)
- [ ] 5.11 Order history list, newest first (ORD-1) (P0)
- [ ] 5.12 Order detail with price paid, address, payment status, status timeline (ORD-2) (P0)
- [ ] 5.13 Server-enforced ownership: users only see their own orders (ORD-3) (P0)
- [ ] 5.14 Tests for concurrent checkout (overselling) and webhook replay
- [ ] 5.15 Guest order lookup, buy again, promo codes (ORD-4, ORD-5, CHK-6) (P2, optional)
- [ ] 5.16 Definition of Done check

## Phase 6: Ratings and reviews (Sprint 6)

- [ ] 6.1 PDP rating summary: average, count, star distribution (REV-1) (P0)
- [ ] 6.2 Review list with title, body, rating, first name, date; sort by newest, highest, lowest (REV-2) (P0)
- [ ] 6.3 Submit review: logged-in, one per product, rating 1 to 5, optional title, body up to 2,000 chars (REV-3) (P0)
- [ ] 6.4 Cached average rating and count on product, recalculated on change (REV-7) (P0)
- [ ] 6.5 Only delivered-order buyers can review; Verified buyer badge (REV-4) (P1)
- [ ] 6.6 Edit and delete own review (REV-5) (P1)
- [ ] 6.7 Admin hide or delete reviews (REV-6) (P1)
- [ ] 6.8 Definition of Done check

## Phase 7: Admin (Sprint 7)

- [ ] 7.1 Admin shell and layout using shared design tokens; role guard (AUTH-5) (P0)
- [ ] 7.2 Product table: search, filter by status and category, sort, pagination (ADM-P1) (P0)
- [ ] 7.3 Create and edit product: name, slug, description, category, collections, fabric, fit, care, status, featured (ADM-P2) (P0)
- [ ] 7.4 Variants: size, color, unique SKU, price, compare-at price, stock (ADM-P3) (P0)
- [ ] 7.5 Images: add by URL with alt text and credit, reorder, set primary, remove (ADM-P4) (P0)
- [ ] 7.6 Archive instead of delete when orders exist; confirmation on every destructive action (ADM-P5) (P0)
- [ ] 7.7 Server-side validation with field-level errors (ADM-P6) (P0)
- [ ] 7.8 Verify: create a product with variants in under 5 minutes
- [ ] 7.9 Order table with status and date filters, search by number or email (ADM-O1) (P0)
- [ ] 7.10 Order detail: customer, address, items, totals, payment status, history log (ADM-O2) (P0)
- [ ] 7.11 Status workflow with only valid transitions (ADM-O3) (P0)
- [ ] 7.12 Carrier and tracking on Shipped, with customer email (ADM-O4) (P1)
- [ ] 7.13 Cancel order, restore stock, trigger refund (ADM-O5) (P1)
- [ ] 7.14 Manage categories and collections; moderate reviews (ADM-P8, ADM-P9) (P1)
- [ ] 7.15 Bulk actions, CSV export, dashboard (ADM-P7, ADM-O6, ADM-O7) (P2, optional)
- [ ] 7.16 Definition of Done check

## Phase 8: Hardening and launch (Sprint 8)

- [ ] 8.1 Playwright end-to-end tests for the five key flows (PRD s7): guest purchase, returning customer, review, admin catalog, admin fulfilment
- [ ] 8.2 Performance: Lighthouse performance and accessibility 90 or higher; LCP under 2.5s on product pages; modern image formats
- [ ] 8.3 Accessibility audit to WCAG 2.1 AA: keyboard, focus, contrast, alt text, form labels and errors
- [ ] 8.4 SEO: sitemap, robots file, canonical tags, structured data check
- [ ] 8.5 Security review: XSS, CSRF, CORS allow-list, SQL injection, input validation on every endpoint, admin authorization tests, authorization on user-owned resources, api only reachable by web and Stripe
- [ ] 8.6 Google Analytics 4 in place (Consent Mode v2, `gtag.js` in web, Measurement Protocol `purchase` and `payment_failed` from the api): page view, search, filter, product viewed, add to cart, checkout started, purchase, payment failed, review submitted, sign-up; key events and custom dimensions configured; Playwright check of events
- [ ] 8.7 Privacy policy, cookie notice, data deletion process, other legal pages
- [ ] 8.8 Compatibility pass: latest two versions of Chrome, Safari, Firefox, Edge; iOS Safari; Android Chrome
- [ ] 8.9 Deploy web to Vercel and api, Postgres and cron to Render (paid instance, no free-tier sleep); custom domains; daily backups verified; health check `/healthz`; uptime check and monitoring active
- [ ] 8.10 Payment reconciliation report (orders vs Stripe)
- [ ] 8.11 Launch checklist: staging sign-off, e2e passing, live Stripe keys with a small real transaction, rollback plan documented, zero critical bugs
- [ ] 8.12 Plan product photoshoot to replace Unsplash placeholders before public launch

---

## Deferred (not in MVP)
Wishlist, gift cards, loyalty, self-serve returns, size recommendations, AR try-on, multi-language and multi-currency, native apps, personalization (PRD s2.2 and s18).
