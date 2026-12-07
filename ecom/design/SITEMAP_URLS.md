# Everloom Sitemap and URL Scheme (TODO 0.8)

Covers every page on `apps/web` (Vercel, `https://everloom.in`) and how URLs map to the api (Render). Wireframes: `WIREFRAMES_*.md`. Architecture: `ARCHITECTURE.md`.

## 1. Site structure
```
Home /
|-- Collections            /collections/[slug]        (New Arrivals, The Essentials, Fabrics We Love)
|-- Categories             /categories/[slug]         (Tops, Bottoms, Outerwear ...; one level of sub-category)
|-- Product                /products/[slug]
|-- Search                 /search?q=
|-- Cart                   /cart
|-- Checkout               /checkout  ->  /checkout/result
|-- Account (signed in)    /account/orders, /account/orders/[orderNumber], /account/addresses
|-- Auth                   /login, /signup, /forgot-password, /reset-password
|-- Info pages             /pages/[slug]  (about, shipping, returns, size-guide, contact, privacy, terms, cookies)
|-- Admin                  /admin/*
`-- System                 /sitemap.xml, /robots.txt, 404, 500
```

## 2. Route table (web)
| Route | Page | Rendering | Indexed | Auth |
|---|---|---|---|---|
| `/` | Home | ISR, revalidate on catalog change | Yes | None |
| `/collections` | All collections list | ISR | Yes | None |
| `/collections/[slug]` | Collection PLP | ISR | Yes (unfiltered) | None |
| `/categories/[slug]` | Category PLP (sub-categories as chips) | ISR | Yes (unfiltered) | None |
| `/products/[slug]` | PDP | ISR, per-product revalidate | Yes | None |
| `/search?q=` | Search results | Dynamic (live api call) | No (`noindex,follow`) | None |
| `/cart` | Cart | Dynamic, client state plus api | No | None |
| `/checkout` | Checkout | Dynamic | No | None (guest allowed) |
| `/checkout/result?order=` | Success, pending, failure | Dynamic, no cache | No | Order token or owner |
| `/login`, `/signup` | Auth forms | Static shell | No | Signed-out only |
| `/forgot-password`, `/reset-password?token=` | Reset | Static shell | No | Signed-out only |
| `/account` | Redirects to `/account/orders` | n/a | No | Signed in |
| `/account/orders` | Order history | Dynamic | No | Signed in |
| `/account/orders/[orderNumber]` | Order detail | Dynamic | No | Owner only (404 otherwise) |
| `/account/addresses` | Saved addresses (P1) | Dynamic | No | Signed in |
| `/pages/[slug]` | Info and legal pages (content in repo as MDX) | Static | Yes | None |
| `/admin` and `/admin/*` | Admin (see section 6) | Dynamic, `no-store` | No | Admin role |
| `/sitemap.xml`, `/robots.txt` | SEO files | Generated | n/a | None |
| `/api/*` | Proxy to Render api (rewrite, not a Next page) | n/a | No | per endpoint |

Reserved: the `/api/` prefix belongs to the Vercel rewrite; no Next route handlers go there. A few web-only handlers live under `/_internal/` (e.g. `/_internal/revalidate`, signed with `REVALIDATE_SECRET`).

## 3. Slugs and identifiers
| Entity | Rule |
|---|---|
| Product, category, collection slug | Lowercase ASCII letters, digits, single hyphens; 3 to 80 characters; generated from the name (accents stripped), editable in admin, unique per entity type |
| Reserved slugs (rejected) | `new`, `all`, `admin`, `api`, `search`, `cart`, `checkout`, `account`, `login`, `signup` |
| Slug change | Old slug kept in a redirects table, served as 308 to the new URL (indefinitely for products) |
| Variant in URL | Optional `?color=sage&size=m` preselects a variant on the PDP; never a separate indexed URL; invalid values are ignored |
| Order number | `EV-` plus a 6-digit sequence, e.g. `EV-100234`; non-guessable access still depends on auth or a signed token, not the number |
| Order token (guest links) | Signed, expiring token in the query (`?t=`), checked by the api; pages with a token send `Referrer-Policy: no-referrer` |
| Trailing slash | None; `/products/linen-shirt/` redirects 308 to no slash. Lowercase enforced by redirect |

## 4. Query parameters
| Param | Used on | Values | Notes |
|---|---|---|---|
| `page` | PLP, search | integer from 1 | 24 per page; out of range returns 404 for page > last |
| `sort` | PLP, search | `newest` (default), `price_asc`, `price_desc`, `rating`; search also `relevance` (default) | Unknown values fall back to default |
| `size`, `color`, `fabric`, `fit` | PLP, search | slug values, repeatable or comma separated (`size=m,l`) | Whitelisted against catalog |
| `price_min`, `price_max` | PLP, search | integer rupees | Validated and clamped |
| `q` | Search | text, 2 to 100 chars, trimmed | Encoded; never echoed unescaped |
| `next` | Auth pages | same-site path starting with `/`, not `//` | Open-redirect protected |
| `review` | PDP | `1` opens the review form | |
| `t`, `order` | Checkout result, order links | token, order ID | |

Filter and sort state is always in the URL so it is shareable and the back button works (FIL-4). Parameters are serialized in a fixed order so equal states produce equal URLs.

## 5. SEO rules for URLs
- **Canonical:** every indexed page has a self-referencing canonical with the clean absolute URL. Filtered, sorted, and searched views set canonical to the unfiltered parent and `robots: noindex,follow`, except page 2 and beyond of an unfiltered list, which are indexable with a self canonical and `rel` prev/next omitted (no longer used by search engines).
- **Duplicates:** a product appears at one URL only (`/products/[slug]`), regardless of the collection or category the shopper came from. Breadcrumbs use the product's one category.
- **Sitemap `/sitemap.xml`:** home, collections, categories, Active products (with `lastmod` and image entries), info pages. Excludes Draft, Archived, search, account, checkout, admin. Split into an index when over 5,000 URLs. Generated on Vercel from an api list endpoint, cached and revalidated with the catalog.
- **robots.txt:** allow all except `/admin`, `/account`, `/checkout`, `/cart`, `/search`, `/api`, `/_internal`; point to the sitemap. Remember that robots.txt does not secure anything; protected pages also use `noindex` and auth.
- **Status codes:** archived or deleted product 404 (410 once deleted permanently); renamed slug 308; unknown collection 404; unauthorized order 404; api down on an uncached page 503 error page (never a soft 200 error).
- **Metadata:** unique title and description per indexed page, Open Graph and schema.org Product on PDP (PDP-10), BreadcrumbList on PLP and PDP. Details in item 0.11.
- **Language and region:** `lang="en-IN"`; single language and currency (INR) in MVP.

## 6. Admin URLs
`/admin/orders`, `/admin/orders/[orderNumber]`, `/admin/products`, `/admin/products/new`, `/admin/products/[id]` (uses ID, not slug, since slugs are editable), `/admin/categories`, `/admin/collections`, `/admin/reviews`; `/admin` redirects to orders (dashboard P2). All send `X-Robots-Tag: noindex` and `Cache-Control: no-store`.

## 7. Api URLs (Render, for reference; full list in 0.10)
- Base `https://api.everloom.in/v1`; the browser reaches it as `https://everloom.in/api/v1/...` through the rewrite.
- Stripe webhook: `https://api.everloom.in/v1/webhooks/stripe` (direct, not through Vercel).
- Health check: `https://api.everloom.in/healthz`.
- Resource names mirror web routes: `/v1/products`, `/v1/products/{slug}`, `/v1/collections/{slug}`, `/v1/categories/{slug}`, `/v1/search`, `/v1/cart`, `/v1/checkout/orders`, `/v1/orders`, `/v1/admin/...`.

## 8. Navigation map
- **Header:** New Arrivals (`/collections/new-arrivals`), The Essentials (`/collections/the-essentials`), Fabrics We Love (`/collections/fabrics-we-love`), Categories menu (top-level categories), search, account, cart.
- **Footer:** Shop (collections, categories), Help (`/pages/shipping`, `/pages/returns`, `/pages/size-guide`, `/pages/contact`), Company (`/pages/about`, `/pages/privacy`, `/pages/terms`, `/pages/cookies`).
- **Breadcrumbs:** Home > Category > Product on PDP; Home > Collection or Category (> Sub-category) on PLP.

## 9. Checks for Phase 2 and 8
- [ ] Every route above exists or is deliberately deferred; unknown paths show the branded 404 with search and popular categories
- [ ] Renamed slug redirect test; reserved slug rejection test
- [ ] Canonical, robots and sitemap output verified for PLP page 1, page 2, filtered, search, and archived product
- [ ] `/admin`, `/account`, `/checkout` never appear in the sitemap or search results
