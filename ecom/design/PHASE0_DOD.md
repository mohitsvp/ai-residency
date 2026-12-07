# Phase 0 Definition of Done Check (TODO 0.14)

PRD s14 defines done per feature: works on mobile and desktop; loading, empty and error states; server-side validation; at least one automated test; keyboard accessible; reviewed and merged; analytics events in place. Phase 0 produces design documents, not running code, so each criterion is applied to the design where it makes sense and marked honestly where it can't apply yet.

| Criterion | Status | Evidence |
|---|---|---|
| Works on mobile and desktop | Done (design) | Every screen in `WIREFRAMES_STOREFRONT.md`, `WIREFRAMES_CHECKOUT.md`, `WIREFRAMES_ACCOUNT.md` has 360px and desktop layouts; admin is desktop-first with mobile layout in `WIREFRAMES_ADMIN.md`. Verified on a real device in each build phase |
| Loading, empty, error states | Done (design) | Listed per screen in all four wireframe files and component set in `COMPONENTS.md` s5 |
| Server-side validation | Specified, not built | Zod at every api route, field-level error shape, price and stock recomputed server-side (`API_SPEC.md` s1, s2; field rules in `WIREFRAMES_CHECKOUT.md`) |
| At least one automated test | Not applicable yet | No code exists. Test intentions are written into the specs: overselling and webhook replay (5.14), analytics events (`ANALYTICS_SEO_A11Y.md` s1.7), a11y axe checks, slug redirects (`SITEMAP_URLS.md` s9). Vitest and Playwright are set up in item 1.3 |
| Keyboard accessible | Done (design) | Component rules in `COMPONENTS.md`, WCAG checklist in `ANALYTICS_SEO_A11Y.md` part 3, ordered focus and alternatives for drag in admin |
| Reviewed and merged | **Not met** | The folder is not a git repository, so nothing is committed or merged. Review was done by Claude (`SCOPE_FREEZE.md` s1), not by a second person. Action: item 1.1 initializes git and pushes the design docs in the first pull request; ask a human to review them |
| Analytics events in place | Specified, not built | Full GA4 event spec with parameters (`ANALYTICS_SEO_A11Y.md` part 1); implementation is item 8.6, with early stub in Phase 2 |

## Phase 0 deliverables, all present
| Item | Deliverable |
|---|---|
| 0.1 | `DECISIONS.md` |
| 0.2 | `design/design-tokens.css`, `design/DESIGN_TOKENS.md` |
| 0.3 | `design/COMPONENTS.md` |
| 0.4 | `design/WIREFRAMES_STOREFRONT.md` |
| 0.5 | `design/WIREFRAMES_CHECKOUT.md` |
| 0.6 | `design/WIREFRAMES_ACCOUNT.md` |
| 0.7 | `design/WIREFRAMES_ADMIN.md` |
| 0.8 | `design/SITEMAP_URLS.md` |
| 0.9 | `design/DATA_MODEL.md` |
| 0.10 | `design/API_SPEC.md` |
| 0.11 | `design/ANALYTICS_SEO_A11Y.md` |
| 0.12 | `design/SCOPE_FREEZE.md` |
| 0.13 | `design/ARCHITECTURE.md` |
| 0.14 | this file |
Audit trail of every change: `AUDIT_LOG.md`.

## Verdict
Phase 0 is complete as a design phase. Two criteria are not met and are carried into Phase 1 on purpose: git and human review (item 1.1), and automated tests (item 1.3 onward). The open decisions in `SCOPE_FREEZE.md` s4 do not block starting Phase 1.
