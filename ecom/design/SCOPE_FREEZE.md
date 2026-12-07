# Everloom MVP Design Review, Scope Freeze and Post-MVP Backlog (TODO 0.12)

Date: 2026-12-06. Reviewed: all Phase 0 documents in `design/`, `DECISIONS.md`, and PRD v1.0.

## 1. Review method and results
Checked every document against the PRD and against each other.
| Check | Result |
|---|---|
| Every PRD requirement ID (87 in the PRD tables) maps to a TODO item | Pass. IDs written as ranges ("PLP-1 to PLP-4") cover PLP-2, PLP-3, PDP-2; PDP-7 is covered by Phase 6 (reviews section) |
| Every screen has mobile and desktop layouts | Pass (storefront, checkout, account; admin is desktop-first with a mobile layout defined) |
| Every screen has loading, empty and error states | Pass, listed per screen in each wireframe file |
| Data model supports every API route and screen field | Pass after fixes below |
| State machine consistent between admin wireframes, API and data model | Pass after fixes below |
| Vercel and Render split reflected in TODO, docs and env vars | Pass |
| Contrast values computed, not estimated | Pass (script; see `DESIGN_TOKENS.md`) |

### Issues found and fixed during this review
| # | Issue | Fix |
|---|---|---|
| 1 | Dark footer had no AA-checked tokens (open since 0.2) | Added dark-surface tokens with ratios 6.7 to 12.6 |
| 2 | Admin wireframe called the transition table "proposed", API spec called itself authoritative | Admin doc now points to `API_SPEC.md` section 4 |
| 3 | GA4 server-side events needed the browser's client ID and session ID, which the order record did not hold | Added `gaClientId`, `gaSessionId`, `purchaseEventSentAt` to `Order`; checkout body carries `analytics` (only with consent) |
| 4 | Earlier inconsistencies fixed along the way | GST sample figure; `packedAt` column that did not exist; stray text in sitemap doc |

### Deliberate departures from the PRD (PRD text is not edited; this list is the record)
| PRD says | We do | Why |
|---|---|---|
| s9: single Next.js app on Vercel | Next.js on Vercel plus Fastify api on Render | User decision |
| s9: Auth.js | Backend-owned sessions and Google OAuth in the api | Fits the split; same-origin cookie via proxy |
| s9: Neon or Supabase | PostgreSQL on Render | Same provider as the api |
| s9: Stripe, Razorpay if India | Stripe, market India, INR | User decision (account eligibility is a risk) |
| s9: analytics unspecified | Google Analytics 4 | User decision |
| CRT-2: guest cart in cookie or local storage | Server-side guest cart keyed by an HttpOnly token | Stock checks stay authoritative |
| PAY-3: stock decremented at payment | Same, plus a `reserved` counter at order creation | Prevents overselling during the payment window |

## 2. Frozen MVP scope
Source of truth is `TODO.md` priorities. Frozen as of this date.

**In scope, P0 (must ship)**
- Catalog: home, collections and categories, PLP with filters and sorting, PDP with gallery, variant selectors, details and SEO
- Search with full-text and fallback, search results and empty state
- Accounts: email and password, Google sign-in, reset by email, secure sessions, roles
- Cart with guest persistence and merge; checkout for guests and users; flat and free-above-threshold shipping; Stripe payment; webhook as the only path to Paid; stock reservation and release; success and failure pages; confirmation email
- Order history and detail with status timeline, owner-only access
- Reviews: summary, list, submit (logged-in, one per product), cached rating
- Admin: product table and CRUD, variants, images by URL, archive-not-delete, validation; order table and detail, status workflow
- Platform: Vercel and Render deployment, CI, error tracking, backups, health checks, GA4 events, legal pages, security review, accessibility and performance targets

**In scope, P1 (should ship; first to cut if a sprint slips)**
Breadcrumbs; Loved by You strip and featured products; Sold out label; size guide modal and related products; search suggestions; mini-cart drawer; rate limiting; verified-buyer reviews, edit and delete own review, admin hide and delete reviews; carrier and tracking with email; cancel with restore stock and refund; manage categories, collections; moderation; saved addresses.

**Optional, P2 (only if time remains, in this order)**
Filter option counts; email verification; guest order lookup and buy again; promo codes; bulk actions; CSV export; admin dashboard.

**Out of scope** (PRD s2.2 and s18): wishlist, gift cards, loyalty, self-serve returns, size recommendations, AR try-on, multi-language and multi-currency, native apps, personalization.

### Change control
After this point, a new idea goes to the backlog below. It enters the MVP only by replacing something of equal or larger size, with the decision recorded in `DECISIONS.md`. Bug fixes and security fixes are not scope changes.

## 3. Post-MVP backlog (ideas parked, not scheduled)
Ideas raised during design plus PRD s18. Priority is a first guess.
| Idea | Why parked | Priority |
|---|---|---|
| Back-in-stock notify me | Needs email list and job; not in PRD | High |
| GST invoice PDF (GSTIN, HSN) | Legal need unconfirmed; see open items | High if required |
| Self-serve returns and refunds (partial) | Manual in MVP (`DECISIONS.md`) | High |
| UPI and wallets, COD | Depends on Stripe eligibility or a Razorpay switch | High |
| Carrier integrations and automatic Delivered status | Admin marks Delivered manually in MVP | Medium |
| Real photoshoot images and own image CDN | Tracked as TODO 8.12 | Medium |
| Wishlist | PRD s2.2 | Medium |
| Admin audit trail screen; more admin roles | Log exists, no UI | Medium |
| Product recommendations, "complete the look" | Beyond related products | Low |
| Multi-currency and multi-language | PRD s2.2 | Low |
| Loyalty, gift cards | PRD s2.2 | Low |
| Native apps | PRD s2.2 | Low |

## 4. Sign-off
- Requested by the user on 2026-12-06 ("complete till 0.14"). The review above was done by Claude; no separate human review has happened.
- **Open decisions carried forward (none block Phase 1):**
  1. Shipping defaults: flat Rs 99, free at Rs 1,999 (proposed, unconfirmed)
  2. GST rates and whether GST invoices are required at launch
  3. Stripe account eligibility for an Indian business (confirm before Phase 5; fallback Razorpay)
  4. Team size and strongest language (PRD s17 Q2), affects pace, not design
  5. Photoshoot date (PRD s17 Q3)
  6. Duplicate-email behavior at signup (decide in 4.2)
  7. Rate-limit storage across multiple Render instances (decide in 4.6)
  8. GA4 property and data streams to be created (needed by Phase 2 for staging, 8.6 for launch)
  9. Cookie consent wording and DPDP or GDPR scope (8.7)
- Name and date of the business owner's approval: ______________ (to be filled in by the owner).
