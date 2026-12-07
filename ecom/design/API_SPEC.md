# Everloom API Routes and Order State Machine (TODO 0.10)

The api lives in `apps/api` on Render. Base URL `https://api.everloom.in/v1`; browsers reach it as `https://everloom.in/api/v1/...` through the Vercel rewrite (`ARCHITECTURE.md`). Data shapes follow `DATA_MODEL.md`; page routes are in `SITEMAP_URLS.md`. Item 1.10 turns this into an OpenAPI file.

## 1. Conventions
| Topic | Rule |
|---|---|
| Format | JSON, UTF-8. Money in integer paise (`price: 249900`). Dates ISO 8601 UTC |
| Auth | Session cookie (`HttpOnly`, `Secure`, `SameSite=Lax`). Levels: **Public**, **Optional** (guest or user), **User**, **Admin** |
| CSRF | Mutations (POST, PATCH, PUT, DELETE) require `Content-Type: application/json` and an `Origin` that matches the allow-list (`WEB_ORIGIN`); otherwise 403. Stripe webhook is exempt and uses signature verification instead |
| Validation | Zod at the edge of every route, shared schemas in `packages/shared`. Unknown fields rejected |
| Errors | `{ "error": { "code": "OUT_OF_STOCK", "message": "...", "fields": { "email": "..." }, "requestId": "..." } }` |
| Status codes | 200, 201, 204; 400 validation (`VALIDATION_FAILED`); 401 not signed in; 403 forbidden or CSRF; 404 not found or not yours; 409 conflict (stale `updatedAt`, duplicate, invalid transition); 422 business rule (stock, price changed); 429 rate limited with `Retry-After`; 5xx with a request ID |
| Pagination | `?page=1&pageSize=24` (max 100); response `{ items, page, pageSize, total, totalPages }` |
| Request ID | `x-request-id` accepted from web or generated, returned on every response and logged |
| Idempotency | `Idempotency-Key` header required on `POST /checkout/orders` and refund actions; same key and same body returns the original response |
| Concurrency | Admin edit routes require the entity's `updatedAt`; mismatch returns 409 `STALE_VERSION` |
| Caching | Public catalog GETs send `Cache-Control: s-maxage=60, stale-while-revalidate=300`; everything else `no-store` |
| Rate limits | See section 5 |

## 2. Public and customer routes

### Catalog (Public)
| Method and path | Purpose | Notes |
|---|---|---|
| `GET /products` | Product list | Query: `collection`, `category`, `size`, `color`, `fabric`, `fit`, `price_min`, `price_max`, `sort`, `page`. Returns cards: name, slug, primary image, min price, compare-at, rating, swatches, `soldOut` |
| `GET /products/{slug}` | Product detail | Active only (404 otherwise; 301 data for renamed slugs via `redirectTo`). Includes variants with `available` quantity, images, rating summary and distribution |
| `GET /products/{slug}/reviews` | Review list | `sort=newest|highest|lowest`, paginated, Visible only. First name only. Includes `viewer` block: `{ canReview, hasReviewed, reviewId }` when signed in |
| `GET /collections`, `GET /collections/{slug}` | Collections, with header copy and hero | |
| `GET /categories`, `GET /categories/{slug}` | Category tree, category with sub-category chips | |
| `GET /search` | Search results | Query: `q` (2 to 100 chars), plus the same filters, sort and paging as `/products`. Full-text with ILIKE fallback (`DATA_MODEL.md` s6) |
| `GET /search/suggestions` | Top 5 suggestions | `q` min 2 chars, tiny payload |
| `GET /catalog/facets` | Filter options and counts (P2) | |
| `GET /config/public` | Shipping rate and free threshold, currency, return window | Cached; lets web display the threshold without hardcoding |
| `GET /sitemap/entries` | URLs and `lastmod` for sitemap generation | Called by Vercel at build and revalidate |

### Auth
| Method and path | Access | Purpose |
|---|---|---|
| `POST /auth/signup` | Public | name, email, password; creates account and session; merges guest cart |
| `POST /auth/login` | Public | email, password; merges guest cart |
| `GET /auth/google`, `GET /auth/google/callback` | Public | OAuth start and callback; same session and merge behavior |
| `POST /auth/logout` | User | Revokes the session, clears cookie |
| `GET /auth/me` | Optional | Returns the user (id, first name, email, role) or `null` |
| `POST /auth/forgot-password` | Public | Always 202 with the same body |
| `POST /auth/reset-password` | Public | token and new password; revokes other sessions |

### Cart (Optional: guest token cookie or user session)
| Method and path | Purpose |
|---|---|
| `GET /cart` | Cart with live availability per line, line totals, subtotal, warnings |
| `POST /cart/items` | `{ variantId, quantity }`; adds or increments; 422 `OUT_OF_STOCK` with `available` |
| `PATCH /cart/items/{id}` | Set quantity; capped at available |
| `DELETE /cart/items/{id}` | Remove |

### Checkout and orders
| Method and path | Access | Purpose |
|---|---|---|
| `POST /checkout/quote` | Optional | Server-side totals for the current cart and chosen shipping (subtotal, shipping, GST included, total). No side effects |
| `POST /checkout/orders` | Optional, `Idempotency-Key` | Body: contact email, shipping address, method, (optional) saved address ID, `analytics: { clientId, sessionId }` (only when analytics consent is granted; stored on the order for GA4 server-side events). In one transaction: revalidates prices and stock, reserves stock, creates the Pending order and order items snapshot, creates the Stripe PaymentIntent. Returns `{ orderNumber, clientSecret, total, reservedUntil, orderToken }`. 422 codes: `OUT_OF_STOCK`, `PRICE_CHANGED`, `CART_EMPTY` |
| `POST /checkout/orders/{number}/retry-payment` | Owner or `orderToken` | New PaymentIntent attempt on the same Pending order within the hold; 409 if expired or not Pending |
| `GET /orders/{number}/status` | Owner or `orderToken` | Lightweight status for the result-page poll: `{ status, paymentStatus, failureReason }` |
| `GET /orders` | User | History, newest first, paginated |
| `GET /orders/{number}` | Owner or `orderToken` | Detail with snapshot items, address, payment display fields, status events. Other users get 404 (ORD-3) |

### Account (User)
| Method and path | Purpose |
|---|---|
| `GET /account/addresses`, `POST`, `PATCH /{id}`, `DELETE /{id}` | Saved addresses (P1); owner enforced |

### Reviews
| Method and path | Access | Purpose |
|---|---|---|
| `POST /products/{slug}/reviews` | User | rating, title, body; 409 if already reviewed; 403 `NOT_A_BUYER` once REV-4 is on; recalculates cached rating in the same transaction |
| `PATCH /reviews/{id}`, `DELETE /reviews/{id}` | User (owner) | Edit or delete own review |

### Webhooks and system
| Method and path | Access | Purpose |
|---|---|---|
| `POST /webhooks/stripe` | Stripe signature | Raw body verified with `STRIPE_WEBHOOK_SECRET`. Insert `StripeEvent` first; duplicates return 200 and do nothing. Handled: `payment_intent.succeeded`, `payment_intent.payment_failed`, `charge.refunded`, `refund.updated`. Unknown types return 200 |
| `GET /healthz` (no `/v1`) | Public | Process up and database reachable; used by Render and uptime monitor |

## 3. Admin routes (all require role `ADMIN`; every mutation writes `AdminAuditLog`)
| Method and path | Purpose |
|---|---|
| `GET /admin/products` | Table: `q` (name, slug, SKU), `status`, `category`, `sort`, paging |
| `POST /admin/products` | Create (status defaults Draft) |
| `GET /admin/products/{id}` | Full record with variants, images, collections |
| `PATCH /admin/products/{id}` | Edit details; `updatedAt` required; activating validates the Active requirements and returns field errors |
| `POST /admin/products/{id}/archive`, `.../restore` | Status change; archive always allowed |
| `DELETE /admin/products/{id}` | Only when zero orders, else 409 `HAS_ORDERS` |
| `POST /admin/products/{id}/variants`, `PATCH /admin/variants/{id}`, `DELETE /admin/variants/{id}` | Variants; delete deactivates when ordered; stock edits rejected below `reserved` |
| `POST /admin/products/{id}/images`, `PATCH /admin/images/{id}`, `DELETE /admin/images/{id}`, `PUT /admin/products/{id}/images/order` | Images by URL, alt, credit, primary flag, reorder |
| `POST /admin/images/validate` | Checks URL host allow-list, https, image content type; returns preview metadata |
| `GET`, `POST /admin/categories`, `PATCH`, `DELETE /admin/categories/{id}` | Taxonomy; delete blocked when it has products |
| `GET`, `POST /admin/collections`, `PATCH`, `DELETE /admin/collections/{id}`, `PUT /admin/collections/{id}/products` | Collections and membership |
| `GET /admin/reviews`, `POST /admin/reviews/{id}/hide`, `.../unhide`, `DELETE /admin/reviews/{id}` | Moderation; recalculates rating |
| `GET /admin/orders` | Table: `q` (number or email), `status`, `from`, `to`, paging |
| `GET /admin/orders/{number}` | Detail with items, address, payments, status events |
| `POST /admin/orders/{number}/transition` | `{ to: "PACKED" | "SHIPPED" | "DELIVERED", carrier?, trackingNumber?, trackingUrl?, note? }`; validated against the state machine below |
| `POST /admin/orders/{number}/cancel` | `{ reason, note, restoreStock, refund }`, `Idempotency-Key`; starts the Stripe refund |
| `POST /admin/orders/{number}/refund/retry` | Retry a failed refund |
| `GET /admin/orders/export` | CSV (P2) |
| `GET /admin/dashboard` | Stats (P2) |

After any product, variant, image, category or collection change the api calls the web app at `POST /_internal/revalidate` (signed with `REVALIDATE_SECRET`) with affected paths; failures are logged and reported in the response so admin shows a warning (`WIREFRAMES_ADMIN.md`).

## 4. Order status state machine
```mermaid
stateDiagram-v2
  [*] --> PENDING : order created, stock reserved
  PENDING --> PAID : Stripe webhook succeeded (system only)
  PENDING --> CANCELLED : hold expired (cron) or admin cancel
  PAID --> PACKED : admin
  PAID --> CANCELLED : admin cancel with refund
  PACKED --> SHIPPED : admin, carrier and tracking required
  PACKED --> CANCELLED : admin cancel with refund
  SHIPPED --> DELIVERED : admin
  DELIVERED --> [*]
  CANCELLED --> [*]
```
### Transition table (authoritative)
| From | To | Actor | Guard | Side effects |
|---|---|---|---|---|
| (new) | PENDING | Customer via checkout | Stock available, prices match | `reserved += qty`, `reservedUntil = now + 30 min`, Payment `REQUIRES_PAYMENT` |
| PENDING | PAID | System (webhook) only | Verified event, `StripeEvent` not seen, amount and currency match order total | `stock -= qty`, `reserved -= qty`, `paidAt`, Payment `SUCCEEDED`, cart cleared, confirmation email queued, GA4 `purchase` sent once via Measurement Protocol (guarded by `purchaseEventSentAt`) |
| PENDING | CANCELLED | System (cron after `reservedUntil`) or Admin | No successful Payment | `reserved -= qty`, `cancelledAt`, reason `HOLD_EXPIRED` or admin reason, no refund |
| PAID | PACKED | Admin | none | Status event row only (no packedAt column) |
| PACKED | SHIPPED | Admin | `carrier` and `trackingNumber` present | `shippedAt`, shipped email with tracking |
| SHIPPED | DELIVERED | Admin | none | `deliveredAt`; review eligibility opens (REV-4) |
| PAID | CANCELLED | Admin | `reason` required | Refund full amount if `refund`; `stock += qty` if `restoreStock`; cancellation email |
| PACKED | CANCELLED | Admin | same as above | Same as above |

Not allowed (api returns 409 `INVALID_TRANSITION`, UI never offers them): any move out of DELIVERED or CANCELLED; PENDING to PACKED, SHIPPED or DELIVERED; PAID to SHIPPED (must pack first); SHIPPED to CANCELLED or any backward move (a shipped order that comes back is a return, handled manually in MVP); any manual move to PAID.
Rules:
- Every transition runs in one transaction with a row lock on the order (`SELECT ... FOR UPDATE`), re-checks the current status (double click or two admins give a clean 409), updates the order and inserts an `OrderStatusEvent` with actor and note.
- **Late payment:** webhook success for an order already CANCELLED (hold expired): try to re-reserve and move it to PAID; if stock is gone, create a full refund, keep the order CANCELLED with reason `LATE_PAYMENT_NO_STOCK`, and email the customer.
- **Payment failed** does not change order status; the Payment row becomes `FAILED` and the customer may retry until `reservedUntil`.
- **Refund state** is tracked on Payment (`REFUNDED`, `PARTIALLY_REFUNDED`), not as an order status. A refund failure leaves the order CANCELLED with a visible warning and a retry action.
- Emails (confirmation, shipped, cancelled) are queued after commit and are idempotent per `(orderId, type)`; send failures never roll back a status change.

## 5. Rate limits (AUTH-6 and abuse control)
| Route group | Limit |
|---|---|
| `POST /auth/login` | 5 per 15 min per email, 20 per 15 min per IP |
| `POST /auth/signup` | 5 per hour per IP |
| `POST /auth/forgot-password`, `reset-password` | 3 per hour per email, 10 per hour per IP |
| `GET /search`, `/search/suggestions` | 60 per minute per IP |
| `POST /cart/*`, `POST /checkout/*` | 60 per minute per IP/session |
| `POST /reviews` | 10 per hour per user |
| Catalog GETs | 300 per minute per IP (CDN absorbs most) |
| Admin | 300 per minute per user |
Implementation note: in-memory limits break with several Render instances; use Postgres or Redis-backed counters (decide in 4.6).

## 6. Authorization matrix (summary)
| Resource | Guest | Customer | Admin |
|---|---|---|---|
| Catalog, search, config | Read | Read | Read |
| Own cart | Yes (token) | Yes | Yes |
| Create order | Yes | Yes | Yes |
| Order detail and status | Only with `orderToken` | Own orders only | All |
| Reviews | Read | Create, edit, delete own | Hide, delete any |
| Addresses | None | Own | None |
| `/admin/*` | 401 | 403 | Yes |
Admin endpoints are checked in api middleware, tested for each route (item 8.5).

## 7. Out of scope here (later items)
OpenAPI file and typed client generation (1.10, 2.1); promo codes `POST /cart/promo` (P2, 5.15); guest order lookup by number plus email (P2, ORD-4); email verification endpoints (P2, AUTH-7); partial refunds and returns.
