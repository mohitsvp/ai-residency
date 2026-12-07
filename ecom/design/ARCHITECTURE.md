# Everloom Architecture: Vercel (web) and Render (api) (TODO 0.13)

## Decision
Frontend on **Vercel**, backend on **Render**. This replaces the PRD s9 assumption of one full-stack Next.js app. Business rules live only in the backend.

## Topology
```
Browser
  |  https://everloom.in
  v
Vercel: apps/web (Next.js App Router)
  |  server components / ISR  --->  Render api (direct, server to server)
  |  browser calls /api/*     --->  rewrite proxy ---> Render api (same-origin cookies)
  v
Render: apps/api (Fastify, TypeScript)  ---> Render Postgres (Prisma)
  ^        ^   cron job: release unpaid stock, purge expired sessions/resets
  |        +-- Resend (email)
  +----------- Stripe webhooks (direct to api.everloom.in, never via Vercel)
```

## Responsibilities
| Layer | Owns |
|---|---|
| `apps/web` (Vercel) | Pages, SEO, ISR caching, UI state, forms, analytics. **No secrets, no DB access, no business rules** |
| `apps/api` (Render) | Auth and sessions, catalog, search, cart, checkout, orders, Stripe, reviews, admin, email, validation, authorization |
| `packages/shared` | Zod schemas, types, money (paise) and order status helpers shared by both |
| Postgres (Render) | Single database, accessed only by api |

## Key design choices
1. **Same-origin proxy for browser calls.** Next.js rewrites `/api/*` to the Render api, so the session cookie is first-party: no CORS for the browser, no third-party cookie issues in Safari, simple CSRF story (SameSite=Lax plus a CSRF token or Origin check on mutations).
2. **Server components call the api directly** with the user's cookie forwarded (for account pages) or without it (public catalog, cached).
3. **Backend-owned auth.** Argon2 password hashes, DB-backed sessions, Google OAuth handled by api. Replaces Auth.js (TODO 4.1). Roles checked in api middleware on every route.
4. **Stripe webhook hits Render directly.** Raw body signature verification, idempotency by event ID, the only path to Paid (PAY-2).
5. **Public catalog is cached on Vercel (ISR).** The api calls a signed revalidate route on web when admin edits products, so pages stay fast and keep working even if Render is waking or busy.
6. **Render cold starts.** Free instances sleep (about 50s wake). Production uses a paid instance (always on). Staging may sleep; the web shows skeleton plus retry for any api call.
7. **Jobs.** Render cron job runs every 5 min: cancel unpaid orders past timeout and release reserved stock; cleanup expired tokens.
8. **API contract.** Versioned REST `/v1`, OpenAPI file, Zod validation, uniform error shape `{ error: { code, message, fields? } }`, pagination `?page=&pageSize=`, request ID header `x-request-id`.
9. **Money** in integer paise end to end; INR formatting only in web.
10. **Images.** Unsplash URLs via Next Image on Vercel (add domain allow-list); later own CDN after photoshoot.

## Environments
| | Web (Vercel) | Api (Render) |
|---|---|---|
| Preview | Per pull request URL | Staging service and staging DB |
| Production | `everloom.in` | `api.everloom.in` (health check `/healthz`) |

Env vars: web has `API_BASE_URL` (server), `NEXT_PUBLIC_SITE_URL`, `REVALIDATE_SECRET`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, Sentry DSN. Api has `DATABASE_URL`, `SESSION_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`, `WEB_ORIGIN` (CORS allow-list and redirect base), `REVALIDATE_SECRET`, Google OAuth keys, `GA_MEASUREMENT_ID`, `GA_API_SECRET`.

## Trade-offs accepted
- Two deployables and a monorepo to maintain, in return for a clean boundary and independent scaling.
- Extra hop (Vercel to Render) adds latency to uncached calls; mitigated by ISR and choosing regions close together (Render Singapore, Vercel functions in Mumbai or Singapore for an India launch).
- Cookie handling depends on the proxy rewrite; direct browser to api calls would need `Domain=.everloom.in` cookies plus CORS.

## Impact on TODO
Updated items: 0.10, 1.1, 1.4, 1.5, 1.7, 1.8, 1.9, 2.1, 2.14, 4.1, 4.4, 4.5, 5.7, 5.8, 8.5, 8.9. New: 0.13 (this doc), 1.10 (deployment config).
