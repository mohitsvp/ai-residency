# Everloom MVP: Decisions (Phase 0.1)

Resolved on 2026-12-06. Source: PRD s17 open questions.

| # | Question | Decision | Notes |
|---|----------|----------|-------|
| 1 | Launch market and currency | India, INR | Prices stored as integer paise. GST-inclusive display prices. Legal pages for India (privacy, terms, shipping, returns) |
| 2 | Payment provider | Stripe | As in PRD PAY-1 to PAY-5. **Risk:** Stripe availability for Indian businesses can be limited or invite-only; confirm account eligibility before Phase 5. Fallback: Razorpay (would change 5.6 to 5.8, 8.10) |
| 3 | Shipping policy | Flat rate, free above threshold, single country | Proposed defaults (editable config, to confirm): flat Rs 99, free at or above Rs 1,999 |
| 4 | Guest checkout | Guest stays guest | Order stored with email; optional "create account" prompt on success page; guest order lookup is P2 (5.15) |
| 5 | Return window | 30 days | Handled manually by support in MVP; self-serve returns deferred |

## Still open (non-blocking for 0.1)
- Team size and strongest language (PRD s17 Q2)
- Photoshoot timing (PRD s17 Q3); tracked in TODO 8.12
- Confirm shipping defaults above (Rs 99 / Rs 1,999)

## Architecture (added 2026-12-06)
| Question | Decision | Notes |
|---|---|---|
| Hosting | Frontend on Vercel, backend on Render | Monorepo with `apps/web`, `apps/api`, `packages/shared`. See `ARCHITECTURE.md` |
| Auth | Backend-owned sessions (replaces Auth.js) | Same-origin cookie via Vercel `/api/*` rewrite |
| Backend stack | Node.js, TypeScript, Fastify, Prisma, Postgres on Render | Assumed; change if you prefer another framework |

## Analytics (added 2026-12-06)
| Question | Decision | Notes |
|---|---|---|
| Analytics vendor | Google Analytics 4 | `gtag.js` in web with Consent Mode v2; `purchase` and `payment_failed` sent server-side from the api via the Measurement Protocol. Orders table stays the source of truth for revenue. See `design/ANALYTICS_SEO_A11Y.md` |
