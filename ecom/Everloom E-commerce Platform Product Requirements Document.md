# Everloom E-commerce Platform: Product Requirements Document

*Version 1.0 (MVP) | Status: Draft for review | Owner: Product Management*

## 1. Overview

### 1.1 Purpose

This document defines the requirements for the first release of the Everloom online store: a responsive web application where customers discover, buy, and track clothing, and where the internal team manages the catalog and orders.

### 1.2 Background

Everloom is a clothing brand built on one idea: everyday essentials in honest fabrics that fit well and last beyond a season. The brand needs a direct-to-consumer storefront that reflects this positioning: calm, visual, trustworthy, and easy to use.

### 1.3 Problem statement

Shoppers who are tired of fast-fashion churn struggle to find well-made basics with clear fabric and fit information, a simple buying experience, and fair returns. Everloom has no sales channel to reach them directly.

### 1.4 Product vision

A fast, beautiful, trustworthy store where buying a good piece of clothing takes minutes and feels effortless.

## 2. Goals and non-goals

### 2.1 Goals (MVP)

1. Let customers browse, search, filter, and evaluate products with confidence.
2. Let customers complete a purchase end to end, securely, on mobile and desktop.
3. Let customers see and review past orders.
4. Give admins self-serve tools to manage the product catalog and fulfil orders without engineering help.
5. Establish a foundation (data model, design system, analytics) that supports later growth.

### 2.2 Non-goals (MVP)

- Native mobile apps
- Loyalty program, gift cards, wishlists, and referral rewards
- Size recommendation engine, AR try-on, style quizzes
- Self-serve returns and exchanges workflow (handled manually via support in MVP)
- Multi-language, multi-currency, and marketplace/multi-vendor features
- Advanced personalization and recommendations

## 3. Target users

| Persona | Description | Key needs |
| --- | --- | --- |
| **Maya, the conscious shopper** (primary) | 22 to 40, urban professional or student, values quality and fit | Clear fabric, fit, and care info; honest reviews; easy checkout |
| **Arjun, the busy repeat buyer** | Knows the brand, wants to reorder fast | Quick login, order history, fast checkout |
| **Sana, the store admin** | Internal merchandiser and operations staff | Fast product entry, accurate stock, clear order queue |

## 4. Success metrics

| Metric | Target (first 90 days after launch) |
| --- | --- |
| Visitor-to-purchase conversion rate | 1.5% or higher |
| Cart abandonment rate | Below 70% |
| Checkout completion rate (started to paid) | 60% or higher |
| Largest Contentful Paint on product pages (mobile) | Under 2.5 seconds |
| Lighthouse performance and accessibility scores | 90 or higher |
| Payment success rate (excluding customer-declined cards) | 98% or higher |
| Admin time to create a product with variants | Under 5 minutes |
| Critical bugs open at launch | 0 |

## 5. Scope summary

| # | Feature | Area |
| --- | --- | --- |
| 1 | Home page | Storefront |
| 2 | Category and collection navigation | Storefront |
| 3 | Search | Storefront |
| 4 | Filters and sorting | Storefront |
| 5 | Product listing page (PLP) | Storefront |
| 6 | Product images (Unsplash-sourced) and product detail page (PDP) | Storefront |
| 7 | Ratings and reviews | Storefront |
| 8 | Cart, checkout, and payment | Storefront |
| 9 | Authentication | Account |
| 10 | Order history | Account |
| 11 | Admin: product catalog CRUD | Admin |
| 12 | Admin: order management | Admin |

## 6. Functional requirements

Priority key: **P0** = must ship in MVP, **P1** = should ship, **P2** = nice to have.

### 6.1 Home page

**User story:** As a visitor, I want to understand what Everloom offers and reach products quickly.

| ID | Requirement | Priority |
| --- | --- | --- |
| HP-1 | Hero section with headline, subheading, and a primary button linking to New Arrivals | P0 |
| HP-2 | Sections for New Arrivals, The Essentials, and Fabrics We Love, populated from the catalog | P0 |
| HP-3 | A Loved by You strip showing top-rated reviews | P1 |
| HP-4 | Header with logo, navigation, search, cart count, and account menu; footer with links and brand line | P0 |
| HP-5 | Admin-controlled featured products (flag on product) | P1 |

**Acceptance criteria:** The page renders from live catalog data, loads in under 2.5 seconds on a mid-range mobile device, and is fully usable at 360px width and above.

### 6.2 Category and collection navigation

**User story:** As a shopper, I want to browse by category or collection.

| ID | Requirement | Priority |
| --- | --- | --- |
| NAV-1 | Top navigation exposes Collections (Women, Men, Essentials, New Arrivals, Summer Linen, Winter Layers) and Categories (T-shirts, Shirts, Trousers, Denim, Dresses, Jackets, Knitwear) | P0 |
| NAV-2 | Each category and collection has its own page at a clean URL (for example /collections/essentials) | P0 |
| NAV-3 | Breadcrumbs on listing and product pages | P1 |
| NAV-4 | Mobile navigation drawer | P0 |
| NAV-5 | A product can belong to multiple collections and one category | P0 |

### 6.3 Search

**User story:** As a shopper, I want to type what I am looking for and see relevant products.

| ID | Requirement | Priority |
| --- | --- | --- |
| SRC-1 | Search box in header, available on all pages | P0 |
| SRC-2 | Matches on product name, description, category, fabric, and color | P0 |
| SRC-3 | Debounced suggestions dropdown showing the top 5 matches | P1 |
| SRC-4 | Results page at /search?q=term with the same filters and sort as listing pages | P0 |
| SRC-5 | Friendly empty state with suggestions and popular categories | P0 |
| SRC-6 | Implementation uses PostgreSQL full-text search with ILIKE fallback | P0 |

### 6.4 Filters and sorting

**User story:** As a shopper, I want to narrow products to what fits my needs.

| ID | Requirement | Priority |
| --- | --- | --- |
| FIL-1 | Filter by size (XS to XXL), color, price range, fabric (cotton, linen, wool, denim), and fit (relaxed, regular, slim) | P0 |
| FIL-2 | Sort by newest, price low to high, price high to low, and top rated | P0 |
| FIL-3 | Active filters shown as removable chips with a clear-all control | P0 |
| FIL-4 | Filter and sort state stored in the URL query string so views are shareable and the back button works | P0 |
| FIL-5 | Filter option counts update based on the current result set | P2 |
| FIL-6 | On mobile, filters open in a slide-up panel with an apply button | P0 |

### 6.5 Product listing page (PLP)

| ID | Requirement | Priority |
| --- | --- | --- |
| PLP-1 | Responsive grid: 2 columns on mobile, 3 on tablet, 4 on desktop | P0 |
| PLP-2 | Product card shows primary image, name, price, average rating, and color swatches | P0 |
| PLP-3 | Pagination (24 products per page) with total result count | P0 |
| PLP-4 | Skeleton loaders while loading; empty state when no products match | P0 |
| PLP-5 | Out-of-stock products remain visible with a Sold out label | P1 |

### 6.6 Product images and product detail page (PDP)

**User story:** As a shopper, I want to see the product clearly and choose my size and color.

| ID | Requirement | Priority |
| --- | --- | --- |
| PDP-1 | Image gallery with thumbnails, swipe on mobile, and zoom on desktop | P0 |
| PDP-2 | Images are sourced from Unsplash, stored as URLs in the database with alt text, sort order, and photographer credit, and served through an optimized image component | P0 |
| PDP-3 | Photographer attribution displayed in an unobtrusive credit line, per Unsplash guidelines | P0 |
| PDP-4 | Color and size selectors; unavailable variants are visibly disabled | P0 |
| PDP-5 | Price, availability message (In stock, Only N left, Sold out), and Add to cart button | P0 |
| PDP-6 | Description, fabric composition, fit notes, and care instructions | P0 |
| PDP-7 | Reviews section (see 6.7) | P0 |
| PDP-8 | Size guide modal | P1 |
| PDP-9 | Related products (same category) | P1 |
| PDP-10 | SEO: unique title and meta description, Open Graph tags, and Product structured data (schema.org) | P0 |

**Acceptance criteria:** Selecting a size and color updates price and stock instantly; Add to cart is disabled until a valid variant is selected; images use responsive sizes and lazy loading below the fold.

### 6.7 Ratings and reviews

**User story:** As a shopper, I want honest feedback from other buyers.

| ID | Requirement | Priority |
| --- | --- | --- |
| REV-1 | Display average rating, rating count, and a star distribution on the PDP | P0 |
| REV-2 | Review list with title, body, rating, author first name, and date; sortable by newest and highest or lowest | P0 |
| REV-3 | Logged-in users can submit one review per product (rating 1 to 5, optional title, body of up to 2,000 characters) | P0 |
| REV-4 | Only customers who purchased the product (delivered order) can review; reviews display a Verified buyer badge | P1 |
| REV-5 | Users can edit or delete their own review | P1 |
| REV-6 | Admin can hide or delete inappropriate reviews | P1 |
| REV-7 | Average rating is cached on the product and recalculated when reviews change | P0 |

### 6.8 Cart, checkout, and payment

**User story:** As a shopper, I want to pay quickly and securely.

**Cart**

| ID | Requirement | Priority |
| --- | --- | --- |
| CRT-1 | Add, update quantity, and remove items; show line totals and subtotal | P0 |
| CRT-2 | Cart persists for guests (cookie or local storage) and is merged into the user cart on login | P0 |
| CRT-3 | Quantity limited to available stock; stock re-validated at checkout | P0 |
| CRT-4 | Mini-cart drawer from the header after adding an item | P1 |

**Checkout**

| ID | Requirement | Priority |
| --- | --- | --- |
| CHK-1 | Guest checkout and logged-in checkout | P0 |
| CHK-2 | Shipping address form with validation; logged-in users can save and reuse addresses | P0 |
| CHK-3 | Shipping method: flat rate and free shipping above a configurable threshold | P0 |
| CHK-4 | Order summary with subtotal, shipping, tax, and total, always calculated on the server | P0 |
| CHK-5 | Order is created in a database transaction with stock validation before payment starts | P0 |
| CHK-6 | Promo codes | P2 |

**Payment**

| ID | Requirement | Priority |
| --- | --- | --- |
| PAY-1 | Payment through Stripe (hosted or embedded elements); the application never sees or stores raw card data | P0 |
| PAY-2 | Order is marked Paid only by a verified, idempotent webhook, never by the browser redirect | P0 |
| PAY-3 | Stock is decremented when payment is confirmed; unpaid orders release reserved stock after a timeout | P0 |
| PAY-4 | Success page, failure page with retry, and confirmation email | P0 |
| PAY-5 | Protection against double submission of the pay button | P0 |

### 6.9 Authentication

| ID | Requirement | Priority |
| --- | --- | --- |
| AUTH-1 | Sign up and log in with email and password; Google sign-in | P0 |
| AUTH-2 | Password hashing with a modern algorithm (argon2 or bcrypt) and minimum strength rules | P0 |
| AUTH-3 | Password reset by email link with expiry | P0 |
| AUTH-4 | Secure session cookies (HttpOnly, Secure, SameSite) and logout | P0 |
| AUTH-5 | Roles: customer and admin; admin routes and APIs protected server-side | P0 |
| AUTH-6 | Rate limiting on login, signup, and reset endpoints | P1 |
| AUTH-7 | Email verification | P2 |

### 6.10 Order history

| ID | Requirement | Priority |
| --- | --- | --- |
| ORD-1 | Logged-in users see a list of their orders (number, date, status, total), newest first | P0 |
| ORD-2 | Order detail page: items with the price paid at purchase time, address, payment status, and status timeline | P0 |
| ORD-3 | Users can only access their own orders (enforced on the server) | P0 |
| ORD-4 | Guest orders can be looked up with order number and email | P2 |
| ORD-5 | Buy again shortcut that adds items back to the cart | P2 |

### 6.11 Admin: product catalog

**User story:** As an admin, I want to manage products without a developer.

| ID | Requirement | Priority |
| --- | --- | --- |
| ADM-P1 | Product table with search, filter by status and category, sort, and pagination | P0 |
| ADM-P2 | Create and edit a product: name, slug (auto-generated, editable), description, category, collections, fabric, fit, care, status (Draft, Active, Archived), featured flag | P0 |
| ADM-P3 | Manage variants per product: size, color, SKU (unique), price, compare-at price, stock | P0 |
| ADM-P4 | Manage images per product: add by URL (with alt text and photographer credit), reorder, set primary, remove | P0 |
| ADM-P5 | Archive instead of hard delete when a product has existing orders; confirmation dialog on every destructive action | P0 |
| ADM-P6 | Server-side validation with clear field-level errors | P0 |
| ADM-P7 | Bulk actions (publish, archive) | P2 |
| ADM-P8 | Manage categories and collections | P1 |
| ADM-P9 | Moderate reviews | P1 |

### 6.12 Admin: order management

| ID | Requirement | Priority |
| --- | --- | --- |
| ADM-O1 | Order table with filters by status and date and search by order number or customer email | P0 |
| ADM-O2 | Order detail: customer, address, items, totals, payment status, and history log | P0 |
| ADM-O3 | Status workflow: Pending, Paid, Packed, Shipped, Delivered, Cancelled; only valid transitions allowed | P0 |
| ADM-O4 | Enter carrier and tracking number when marking Shipped; customer receives an email | P1 |
| ADM-O5 | Cancel an order, restore stock, and trigger a refund in the payment provider | P1 |
| ADM-O6 | Export orders to CSV | P2 |
| ADM-O7 | Basic dashboard: orders today, revenue, low-stock products | P2 |

## 7. Key user flows

1. **Browse to purchase (guest):** Home, category page, filter, product page, select variant, add to cart, checkout (address and shipping), pay, success page, confirmation email.
2. **Returning customer:** Log in, search, product page, add to cart, checkout with saved address, pay, order appears in history.
3. **Review:** Order delivered, user opens product page, submits rating and review, average rating updates.
4. **Admin catalog:** Log in as admin, create product, add variants and images, set status to Active, product appears on the storefront.
5. **Admin fulfilment:** Open paid order, mark Packed, mark Shipped with tracking, customer notified.

## 8. Non-functional requirements

| Area | Requirement |
| --- | --- |
| **Performance** | LCP under 2.5s on mobile; images lazy-loaded and served in modern formats; key pages statically generated or cached |
| **Security** | HTTPS everywhere; input validation on every endpoint; protection against XSS, CSRF, and SQL injection; secrets kept server-side; authorization checks on all user-owned resources; PCI scope minimized by using the provider's hosted fields |
| **Reliability** | Idempotent payment webhook; database transactions for stock and orders; daily automated database backups |
| **Accessibility** | WCAG 2.1 AA: keyboard navigation, visible focus, contrast, alt text, form labels and errors |
| **SEO** | Clean URLs, sitemap, robots file, canonical tags, structured data |
| **Compatibility** | Latest two versions of Chrome, Safari, Firefox, and Edge; iOS Safari and Android Chrome |
| **Privacy** | Privacy policy, cookie notice, and data deletion on request (GDPR or local equivalent) |
| **Observability** | Error tracking, structured logs, and uptime check |
| **Maintainability** | TypeScript strict mode, linting, CI on every pull request, documented setup |

## 9. Technical approach

| Layer | Choice |
| --- | --- |
| Framework | Next.js (App Router) with TypeScript |
| Database and ORM | PostgreSQL with Prisma |
| Validation | Zod |
| Auth | Auth.js (credentials and Google) |
| Payments | Stripe (test mode first); Razorpay if the target market is India |
| UI | Tailwind CSS and shadcn/ui |
| Search | PostgreSQL full-text search |
| Images | Unsplash URLs in the database, served via the framework image component |
| Email | Resend |
| Hosting | Vercel (app) and Neon or Supabase (database) |
| Testing and quality | Vitest, Playwright, ESLint, Prettier, GitHub Actions, Sentry |

## 10. Data model (high level)

- **User**: id, name, email, password hash, role
- **Category**, **Collection** (many-to-many with Product)
- **Product**: name, slug, description, fabric, fit, care, status, featured, cached rating average and count
- **ProductVariant**: size, color, SKU, price, compare-at price, stock
- **ProductImage**: URL, alt text, sort order, photographer credit and link
- **Review**: user, product, rating, title, body, status
- **Cart**, **CartItem**
- **Address**
- **Order**: number, user or guest email, status, totals, address snapshot
- **OrderItem**: variant reference plus a **price and name snapshot**
- **Payment**: provider reference, status, amount

**Rules:** money stored as integer minor units; stock lives on the variant; order items never depend on the live product price; products with orders are archived, not deleted.

## 11. Design and brand requirements

- Palette: off-white `#F6F1EA`, charcoal `#2B2B2B`, terracotta `#C46A4A`, sage `#9CAF88`
- Typography: serif headings (Playfair Display), sans-serif body (Inter)
- Photography: natural light, neutral backdrops, fabric close-ups
- Voice: warm, clear, quietly confident; no hype or pressure tactics
- Design tokens defined once and reused across storefront and admin
- Every screen includes loading, empty, and error states

## 12. Analytics and tracking

Track: page view, search performed, filter applied, product viewed, add to cart, checkout started, payment succeeded, payment failed, review submitted, and sign-up completed. Use these to build the funnel (browse, product, cart, checkout, purchase) and monitor the success metrics in section 4.

## 13. Release plan

| Sprint (2 weeks each) | Deliverable |
| --- | --- |
| 1 | Project setup, design tokens, database schema, seed data (about 20 products, sample reviews, admin user) |
| 2 | Product list and detail APIs; home, PLP, and PDP pages |
| 3 | Search, filters, sorting |
| 4 | Authentication, cart, guest-cart merge |
| 5 | Checkout, payments, webhook, order history, emails |
| 6 | Ratings and reviews |
| 7 | Admin product CRUD and order management |
| 8 | Hardening: testing, SEO, performance, accessibility, security review, deployment |

**Launch checklist:** staging sign-off, end-to-end test passing, payment switched to live keys with a small real transaction, backups verified, monitoring active, legal pages published, rollback plan documented.

## 14. Definition of done (per feature)

Works on mobile and desktop; has loading, empty, and error states; validated on the server; covered by at least one automated test; accessible by keyboard; reviewed and merged to main; analytics events in place.

## 15. Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Overselling stock during concurrent checkouts | Cancelled orders, unhappy customers | Transactional stock checks and a reservation timeout |
| Payment and order states drifting apart | Lost revenue, support load | Webhook as the single source of truth; idempotency keys; reconciliation report |
| Unsplash images are stock photos, not real products | Weak product trust; limited usefulness for fit and fabric detail | Treat as placeholder; plan a photoshoot before public launch |
| Unsplash attribution and rate limits | Policy violation or broken images | Store URLs and credits in the database; never call the API at runtime |
| Scope creep | Delayed launch | Freeze MVP scope; log new ideas to a Phase 2 backlog |
| Admin routes exposed | Data breach | Server-side role checks on every admin endpoint; security tests |
| Brand name conflict | Rebrand cost | Trademark and domain search before launch |

## 16. Assumptions and dependencies

- A single currency and single country at launch, with flat-rate shipping
- Accounts needed with Stripe, an email provider, hosting, and a database provider
- Returns and refunds are handled manually by support in the MVP
- Final product copy, pricing, and size charts are supplied by the business

## 17. Open questions

1. What is the target launch market (drives currency, tax, payment provider, and legal pages)?
2. Is the team building solo or with several developers, and what is the strongest language?
3. Is a real product photoshoot planned before public launch?
4. What is the shipping policy (flat rate, free threshold, regions served)?
5. Should guest checkout create an account automatically?
6. What is the return window, so the policy page and later returns feature can be designed?

## 18. Future roadmap (post-MVP)

- **Phase 2:** wishlist, promo codes and gift cards, self-serve returns, back-in-stock alerts, size recommendations, email marketing flows
- **Phase 3:** loyalty program, personalization, AR try-on, mobile apps, multi-currency and multi-language, omnichannel inventory, advanced analytics and A/B testing
