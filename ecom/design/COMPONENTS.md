# Everloom Component Inventory (TODO 0.3)

Tokens from `design-tokens.css`. Phase 1.2 builds these on shadcn/ui (Radix) where noted. Every interactive component: min 44px tap target, visible `:focus-visible` ring, keyboard operable, and states listed below. Every data component needs loading, empty and error states (PRD s11).

Standard states: default, hover, focus, active, disabled, loading (where async), error (where input).

## 1. Primitives
| Component | Variants / props | Notes |
|---|---|---|
| Button | primary (accent fill, white text), secondary (outline), ghost, destructive; sizes md (44px), sm (36px, admin only), lg; icon-only (needs aria-label); loading with spinner, label kept, `aria-busy`, click disabled (PAY-5) | shadcn Button |
| Link | inline (underlined), nav, muted | Never color-only; underline on inline links |
| Input | text, email, password (show/hide toggle), number, search | Visible label always, helper text, error text linked via `aria-describedby`, border `--color-border-strong` |
| Textarea | with character counter (review body, 2,000 max) | |
| Select | native on mobile, styled on desktop | shadcn Select |
| Checkbox, Radio | with label; Radio group for shipping method | |
| Quantity stepper | minus, number, plus; clamps to stock | Announces changes (`aria-live`) |
| Color swatch | circle, selected ring, unavailable (diagonal strike + disabled), tooltip with color name | Selector: radio group semantics; name never color-only |
| Size selector | pill button group; selected, unavailable (struck through, disabled), low stock hint | Radio group |
| Chip | filter chip with remove (x), static tag | Active filters (FIL-3), "Clear all" |
| Badge | New, Sold out, Low stock, Verified buyer; order status badges (Pending, Paid, Packed, Shipped, Delivered, Cancelled) | Status has text plus icon, not color alone |
| Star rating | display (fractional), input (1 to 5, keyboard arrows) | Text alternative "4.5 out of 5" |
| Price | current, compare-at (struck, with "was" for screen readers), INR format from paise | One formatter, `Intl.NumberFormat('en-IN')` |
| Icon set | cart, search, user, menu, close, chevrons, heart-free (wishlist deferred), filter, truck, check, alert | One library (lucide) |
| Avatar / initials | reviewer first name | |
| Divider, Spacer | | |

## 2. Product and catalog
| Component | Contents / states |
|---|---|
| Product card | Image (aspect 4:5, lazy), name, price (+ compare-at), rating and count, swatch row, Sold out badge, New badge. States: loading skeleton, hover (second image optional), out of stock. Whole card is one link |
| Product grid | 2 / 3 / 4 columns (mobile / tablet / desktop); skeleton grid; empty; error with retry |
| Image gallery | Main image, thumbnails, mobile swipe with dots, desktop zoom, keyboard arrows, photographer credit line, alt text |
| Review summary | Average, count, star distribution bars |
| Review item | Stars, title, body, first name, date, Verified buyer badge, own-review edit/delete menu |
| Review form | Star input, title, body with counter, submit, field errors |
| Size guide | Table inside modal |
| Collection tile | Image, title, link (Home sections) |

## 3. Navigation and layout
| Component | Notes |
|---|---|
| Header | Logo, primary nav, search, account menu, cart icon with count; sticky; mobile collapses to menu button |
| Mobile nav drawer | Left slide-in, focus trapped, Esc closes, collections and categories list |
| Footer | Links, policies; dark-surface variant needs its own contrast tokens (open item in DESIGN_TOKENS.md) |
| Breadcrumbs | `nav aria-label="Breadcrumb"`, current page `aria-current` |
| Pagination | Prev, next, page numbers, "Showing 1 to 24 of N"; link-based (SEO) |
| Search box | Header input with debounced suggestions (top 5), listbox semantics, recent/popular |
| Container, Section header | Max width 1280, heading with optional link |
| Admin shell | Sidebar (collapses on mobile), top bar, page header with actions |
| Tabs | Admin product form sections, order detail |

## 4. Overlays
| Component | Notes |
|---|---|
| Modal / dialog | Size guide, confirmations; focus trap, Esc, return focus; shadcn Dialog |
| Confirm dialog | Destructive actions (archive, delete, cancel order); names the item; destructive button |
| Slide-up panel (bottom sheet) | Mobile filters (FIL-6) with Apply and Clear; drag handle optional |
| Drawer (right) | Mini-cart (CRT-4): items, subtotal, View cart, Checkout |
| Toast | success, error, info; `role="status"`/`alert`, auto-dismiss 5s, pause on hover, dismissible |
| Tooltip, Popover | Swatch names, account menu |
| Dropdown menu | Account, row actions in admin |

## 5. Feedback states
| Component | Notes |
|---|---|
| Skeleton | Card, gallery, text lines, table rows; no layout shift (reserve aspect ratio) |
| Spinner | Inline in buttons, page-level fallback |
| Empty state | Icon, title, helper text, primary action. Variants: empty cart, no search results (suggestions + popular categories, SRC-5), no filter matches (clear filters), no orders, no reviews, admin empty table |
| Error state | Inline (field), section ("Could not load", Retry), page (404, 500), payment failed (retry) |
| Alert / banner | info, warning, error, success; stock warnings, form-level errors |
| Progress | Checkout steps indicator; order status timeline (Pending to Delivered) |

## 6. Forms (composed)
Address form (name, phone, line 1 and 2, city, state, PIN code, with validation), login, signup, password reset, checkout payment container, product form (admin), variant table editor, image list editor (reorder, primary, remove), filter panel (size, color, price range slider with number inputs, fabric, fit).

## 7. Data display (admin)
Data table (sortable headers, row select, pagination, loading rows, empty row), filter bar, status select with valid-transition options only, key-value detail list, history log timeline, stat card (P2 dashboard).

## Build order (feeds Phase 1.2 and 2)
1. Primitives: Button, Input, Select, Checkbox, Badge, Chip, Price, Star rating
2. Feedback: Skeleton, Empty, Error, Toast
3. Overlays: Modal, Drawer, Bottom sheet
4. Catalog: Product card, grid, gallery, swatches, size selector
5. Navigation: Header, mobile drawer, Footer, Breadcrumbs, Pagination
6. Admin: Data table, shell, forms

## Accessibility rules for all components
Keyboard operable; visible focus; labelled; errors announced and linked to fields; 44px targets; no color-only meaning; respects `prefers-reduced-motion`; contrast per `DESIGN_TOKENS.md`.
