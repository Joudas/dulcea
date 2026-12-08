# 03-01_menu-visual-polish

**Status:** done
**Roadmap phase:** Phase 1 — Frontend with mock data
**Date:** 2026-12-06
**Depends on:** 03

## 1. Problem

The menu from 03 works but looks like a default shadcn page: a plain title, identical grey-on-cream cards,
flat placeholder tiles, and chips with no sense of where you are. It does not feel like a street dessert
stand, and an audit against the Web Interface Guidelines found gaps (no skip link, no reduced-motion
handling, headings skipping a level, numbers without tabular figures).

## 2. Root cause

03 prioritized structure and data flow over visuals, as planned. N/A as a bug.

## 3. Solution

**Constraint:** the palette does not change. Only existing tokens in `globals.css` are used
(`background #faf3e7`, `card #fffdf8`, `primary #7b3fa0`, `accent #e8b04b`, `secondary/muted #ede3d4`,
`foreground #212529`, `destructive`, `border #e2d5c1`). No new colors, no new fonts (Fredoka for headings,
Geist for body stay). Dark mode is out of scope: its tokens are still shadcn defaults and the app has no toggle.

### Design plan (frontend-design)

- **Subject:** a Colombian street dessert stand (obleas, fresas con crema, micheladas). Audience: people
  ordering from their phone, often outdoors. Primary job: find an item fast and see its price.
- **Memorable thing (one place):** a stall **awning** at the top of the menu page, a scalloped edge in
  alternating `primary` and `accent` stripes, with the page title hanging under it like a shop sign.
  Everything else stays quiet.
- **Type:** Fredoka for the title and category headings, larger and tighter (`text-balance`); Geist for
  body. Clear scale: title 40/48, category 28, product 18, body 14, price 16 semibold with tabular figures.
- **Layout:** left-aligned content, `max-w-6xl`, 1/2/3 column grid as today. Body copy capped near 60ch.
- **Cards:** hierarchy through radius, not decoration: card `rounded-xl`, image tile inset with
  `rounded-lg`, price as a pill. The placeholder tile gets a subtle pattern (CSS `repeating-linear-gradient`
  built from the category tint) and a larger icon, so missing photos look intentional. One soft shadow on
  hover only.
- **Chips:** the chip of the section in view is filled with `primary`; the others stay outlined. Edge fade
  hints that the row scrolls. Works without JS (plain anchors); the active state is progressive enhancement.
- **Motion:** one load moment only: the awning stripes slide in once. Hover lift on cards uses
  `transform` + `opacity`/`box-shadow` with explicit properties (never `transition: all`), and everything
  is disabled under `prefers-reduced-motion`.
- **Copy:** Spanish sentence case, active voice (already the case). The guidelines' "Title Case" rule is
  English-specific and is not applied.

### Review against generic defaults

| Plan item considered                  | Verdict | Change                                                       |
| ------------------------------------- | ------- | ------------------------------------------------------------ |
| Big hero number + gradient accent     | Dropped | Not this subject; replaced by the awning                     |
| Uppercase tracked eyebrow over titles | Dropped | Adds no information                                          |
| Fade-and-slide-up on every section    | Dropped | Single load moment only                                      |
| Cream background + terracotta accent  | Kept    | Palette is fixed by the client, not a free choice            |
| Identical rounded cards + same shadow | Revised | Radius hierarchy (card, tile, pill) and shadow only on hover |

### Guideline audit of 03 (web-design-guidelines)

| Finding                                                                 | Where                                 | Fix                                                                       |
| ----------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------- |
| No skip link to main content                                            | `layout.tsx` `<body>`                 | Add "Saltar al contenido" link, `id="contenido"` on `<main>`              |
| Product names are not headings (h1 → h2 → nothing)                      | `ProductCard.tsx` `CardTitle`         | Render the title as `<h3>`                                                |
| Prices without `tabular-nums`                                           | `ProductCard.tsx` price `<p>`         | Add `tabular-nums`                                                        |
| Headings without `text-wrap: balance`                                   | `MenuPage.tsx`, `CategorySection.tsx` | Add `text-balance`                                                        |
| No `prefers-reduced-motion` handling and no smooth anchor scroll policy | `globals.css`                         | Smooth scroll only when motion is allowed                                 |
| No `touch-action: manipulation` on chips                                | `CategoryNav.tsx`                     | Add `touch-manipulation`                                                  |
| No `theme-color` meta                                                   | `layout.tsx` `metadata`/`viewport`    | `viewport.themeColor = "#faf3e7"`                                         |
| `<img>` branch has no `width`/`height`                                  | `ProductCard.tsx` lines 35–42         | Use `next/image` with `fill` inside the fixed-ratio tile when images land |
| Brand name should not be auto-translated                                | `SiteHeader.tsx` brand link           | Add `translate="no"`                                                      |

Already compliant: icon-only controls (none), decorative icons `aria-hidden`, `:focus-visible` rings,
`scroll-mt` on anchors, no `transition: all`, `Intl.NumberFormat` for money.

**Discarded:** scroll-driven or parallax effects on cards (motion without purpose); adding a new display
font (client asked to keep the current look); Framer Motion (a CSS-only load moment is enough).

## 4. Changes

Line ranges refer to the commit where 03 is merged.

| File                                                | Lines (from–to) | Anchor                     | Action | Description                                                                                            |
| --------------------------------------------------- | --------------- | -------------------------- | ------ | ------------------------------------------------------------------------------------------------------ |
| `src/app/layout.tsx`                                | 31–45           | `RootLayout`               | modify | Skip link, `id="contenido"` on `<main>`; export `viewport` with `themeColor`                           |
| `src/app/globals.css`                               | 120–140         | `@layer base`              | modify | `scroll-behavior: smooth` inside `prefers-reduced-motion: no-preference`; awning keyframes + utilities |
| `src/shared/ui/organisms/SiteHeader.tsx`            | brand `Link`    | `SiteHeader`               | modify | `translate="no"` on the brand link                                                                     |
| `src/features/menu/components/MenuAwning.tsx`       | —               | —                          | add    | Presentational: scalloped striped awning (inline SVG, palette tokens), `aria-hidden`                   |
| `src/features/menu/pages/MenuPage.tsx`              | 9–25            | `MenuPage`                 | modify | Awning + title as a shop sign, `text-balance`, intro copy capped at 60ch                               |
| `src/features/menu/components/CategoryNav.tsx`      | 1–30            | `CategoryNav`              | modify | Client component: active chip via `IntersectionObserver`, edge fade, `touch-manipulation`              |
| `src/features/menu/hooks/useActiveCategory.ts`      | —               | `useActiveCategory(slugs)` | add    | Returns the slug of the section in view; falls back to none without JS                                 |
| `src/features/menu/components/CategorySection.tsx`  | 12–30           | `CategorySection`          | modify | Larger heading with `text-balance`, vertical rhythm                                                    |
| `src/features/menu/components/ProductCard.tsx`      | 21–73           | `ProductCard`              | modify | `<h3>` title, inset tile with pattern, price pill with `tabular-nums`, hover lift, sold-out styling    |
| `src/features/menu/utils/categoryVisuals.ts`        | 16–40           | `visuals`                  | modify | Add per-category pattern classes built from existing tokens                                            |
| `src/features/menu/components/ProductCard.test.tsx` | —               | —                          | modify | Assert the product name is a level-3 heading                                                           |
| `src/features/menu/components/CategoryNav.test.tsx` | —               | —                          | add    | Links point to `#slug`; the chip matching the active slug has `aria-current="true"`                    |

### Added

- `MenuAwning` component, `useActiveCategory` hook, `CategoryNav.test.tsx`.
- No new dependencies, colors or fonts.

### Removed

- Nothing.

### Implementation notes

- The tile pattern is one shared overlay drawn with the tile's own text color, so `categoryVisuals.ts` did not change (simpler than per-category patterns).
- `ProductCard` renders its own `<h3>` instead of `CardTitle` (which is a `div`).
- Manual checks done: 375px and 1280px visually, active chip on scroll. Not run: OS reduced-motion toggle and keyboard skip-link walkthrough (CSS-guarded / standard `sr-only` pattern).

## 5. Expected result

- The menu opens under a striped, scalloped awning in purple and gold with the title hanging below it.
- Cards have a patterned placeholder tile, a price pill, and a subtle lift on hover (not on touch).
- While scrolling, the chip of the visible category turns purple; tapping a chip still jumps to the section.
- Keyboard users can skip straight to the menu; reduced-motion users get no animation and no smooth scroll.
- Layout is unchanged at 375px (no horizontal scroll, no layout shift without images).

## 6. Validation

- [x] `ProductCard.test.tsx`: product name is exposed as a level-3 heading
- [x] `CategoryNav.test.tsx`: each chip links to `#slug`; the active slug gets `aria-current="true"`
- [x] Manual: at 375px, 768px and 1280px the awning, cards and chips look right; no horizontal scroll
- [ ] Manual: Tab from the page start shows the skip link first and it moves focus to the menu
- [ ] Manual: with "reduce motion" enabled in the OS, the awning does not animate and anchor jumps are instant
- [ ] Manual: contrast of text on every tile and chip state stays ≥ 4.5:1 (primary on background, white on primary)
- [x] `pnpm build` still marks `/` as static; `pnpm lint`, `pnpm typecheck`, `pnpm test:run` pass

## Concepts to study before approving

- Progressive enhancement: why the chips work with plain anchors and `IntersectionObserver` only adds the active state.
- `prefers-reduced-motion` and why only `transform`/`opacity` are animated.
- Why a client component (`CategoryNav`) can still be server-rendered and be exported from `index.ts`.
