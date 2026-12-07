# Everloom Design Tokens (TODO 0.2)

Source of truth: `design-tokens.css`. Used by storefront and admin (PRD s11). WCAG 2.1 AA: text 4.5:1, large text (24px, or 18.66px bold) and UI components 3:1.

## Key finding: raw brand colors fail AA as text
| Pair | Ratio | Verdict |
|---|---|---|
| Terracotta `#C46A4A` on off-white | 3.39 | Fails normal text; large text and icons only |
| White on terracotta `#C46A4A` | 3.81 | Fails for button labels |
| Sage `#9CAF88` on off-white | 2.10 | Fails as text or icon |
| White on sage | 2.36 | Fails |

**Fix:** keep brand colors for decoration, add AA-safe variants for text and controls. Brand hex values are unchanged.

## Contrast check (all pass)
| Use | Foreground | Background | Ratio |
|---|---|---|---|
| Body text | charcoal `#2B2B2B` | off-white `#F6F1EA` | 12.60 |
| Body text on cards | charcoal | white | 14.16 |
| Body text on muted surface | charcoal | `#EDE5DA` | 11.34 |
| Muted text | `#6B6B6B` | off-white | 4.74 |
| Muted text on white | `#6B6B6B` | white | 5.33 |
| Link, accent text | accent `#A4502F` | off-white | 4.96 |
| Primary button label | white | accent `#A4502F` | 5.57 |
| Secondary text | `#5A6B47` | off-white | 5.15 |
| Sage badge text | charcoal | sage `#9CAF88` | 6.00 |
| Input and control border (UI, 3:1) | `#8C8478` | off-white | 3.29 |
| Focus ring (UI, 3:1) | `#A4502F` | off-white | 4.96 |
| Error | `#B3261E` | off-white | 5.82 |
| Success | `#2F6B3A` | off-white | 5.69 |
| Warning | `#7A5200` | off-white | 6.16 |

Rules: never use `--color-border` (1.21) for input outlines, only dividers. Never use `--color-accent-brand` or `--color-secondary-fill` for text. Never rely on color alone for status (add icon or text).

## Type scale
Headings Playfair Display, body Inter. Scale 12/14/16/18/20/24/30/36/48 px. Body never below 16px on mobile. Line height 1.2 headings, 1.5 body. Load with `font-display: swap` and only needed weights (400, 500, 600) to protect LCP.

## Other tokens
- Spacing: 4px base, steps 4 to 96
- Radii: 4, 8, 12, full
- Shadows: sm, md, lg, warm charcoal at low opacity
- Focus ring: 2px solid accent, 2px offset, via `:focus-visible`
- Breakpoints: 360 (design baseline), 768, 1024, 1280; tap target minimum 44px
- Motion: 150ms and 250ms, zero under `prefers-reduced-motion`

## Dark surface (footer), added in 0.12
| Use | Foreground | Background | Ratio |
|---|---|---|---|
| Footer text and links | `#F6F1EA` | charcoal `#2B2B2B` | 12.60 |
| Footer muted text | `#C9C1B5` | charcoal | 7.94 |
| Footer accent link | `#E0A58C` | charcoal | 6.70 |
| Focus ring on dark | `#F6F1EA` | charcoal | 12.60 |
Tokens: `--color-surface-dark`, `--color-text-on-dark`, `--color-text-muted-on-dark`, `--color-accent-on-dark`, `--color-focus-on-dark`. Apply the dark focus color inside the footer via a `.on-dark` scope.
