# 03-02_menu-scan-redesign

**Status:** done
**Roadmap phase:** Phase 1 — Frontend with mock data
**Date:** 2026-12-08
**Depends on:** 03-01

## 1. Problem

People order from their phone, often outdoors, to find an item fast and see its price (03-01). Today a
375×812 screen shows about one product: each card is 386px tall, mostly an empty placeholder tile. Nothing
on the card says it can be tapped.

Found while measuring the current menu:

| # | Finding | Evidence |
| - | ------- | -------- |
| P1 | One product per screen on mobile | Card height 386px at 375px wide |
| P2 | Jumping to a category lands too low | Section top at 256px, nav bottom at 125px: `scroll-padding-top: 8rem` and `scroll-mt-32` add up |
| P3 | The active chip can be off screen | "Bebidas" chip starts at x=379 on a 375px screen and `CategoryNav` never scrolls the row |
| P4 | Sold-out text is hard to read | `opacity-60` on the card leaves the description near 2.9:1 (computed from tokens) |
| P5 | No visible add affordance | The whole card is a stretched button with no visual cue |
| P6 | The price looks like a control | Pill style, same shape as the category chips |
| P7 | Touch targets under 44px | Category chips are 36px tall |
| P8 | The awning has a visible seam and stretches | Separate `rect` + `path` per stripe; `preserveAspectRatio="none"` widens the scallops on desktop |

## 2. Root cause

03-01 added personality on top of a catalog-style grid (large image tile first). Without photos the tile
carries no information but still takes most of the space.

## 3. Solution

Treat the menu as a task surface: scanning and price first, decoration only in the header.

**Decisions agreed with the user**

1. Scope: product list, cards, category nav and menu header. The customizer and the cart do not change.
2. Cards become compact rows: text on the left, square thumbnail on the right.
3. No photos yet: it must look finished without them and accept them later.
4. A visible "+" on each available product; it opens the customizer as today.
5. Keep the awning and the current identity. Same palette and fonts, no new dependencies.
6. Desktop gets its own layout: a fixed category column on the left, products on the right. The cart does
   not change (no side order panel).

**Design**

- **Row card:** name (`h3`, 16px), description clamped to 2 lines, price as plain semibold text with
  `tabular-nums` ("Desde $ 5.000"). Thumbnail 96×96 on the right, same pattern and icon (`size-9`).
  Card padding 12px, 12px between cards. Target height: 140px or less.
- **"+" button:** 44×44 filled `primary` circle over the thumbnail's bottom-right corner. It is visual only
  (`aria-hidden`, `pointer-events-none`): the existing stretched button stays the single control, so there
  is no second tab stop and the whole row stays clickable.
- **Sold out:** no card-wide opacity. Only the thumbnail turns grayscale, the "Agotado" badge sits next to
  the price, text keeps full contrast, no "+".
- **Grid:** 1 column below `md`, 2 from `md` up. The same row card at every width; the thumbnail grows to
  112×112 from `lg`.
- **Desktop layout (`lg`, 1024px and up):** the awning and title span the container; below them a
  `13rem | 1fr` grid holds the category column and the sections.
- **Category column (`lg`):** the same `CategoryNav`, stacked vertically, `sticky` under the header
  (`top-24`, `self-start`), without the bar background, bottom border or edge fade. Items are full width and
  left aligned; the active one is filled `primary`. No new component and no JS difference between layouts.
- **Anchor offset (`lg`):** there is no top bar to clear, so `scroll-padding-top` drops from `8rem` to
  `5.5rem`.
- **Header:** tighter spacing and a smaller title on mobile (`text-3xl`, `sm:text-5xl`) so at least three
  products are visible on first load.
- **Awning:** one shape per stripe repeated through an SVG `<pattern>` at a fixed size, so scallops keep
  their proportion at any width and the seam disappears.
- **Category nav:** chips 44px tall; the row scrolls horizontally to keep the active chip visible (set
  `scrollLeft` on the list, never `scrollIntoView`, which would also move the page); edge fade only below
  `lg`; instant scroll under reduced motion.
- **Anchor offset:** keep `scroll-padding-top` and remove `scroll-mt-32`.

**Discarded**

- Two-column grid on mobile: names and descriptions wrap badly at about 165px per card.
- Keeping the large card with a shorter image: still under two products per screen.
- Sticky bottom order bar and desktop order panel: not selected; they belong with a cart change (05).
- Desktop cards with the image on top in 4 columns: spends the space on empty tiles again.
- Search and filters: 10 products in 4 categories do not need them.

## 4. Changes

All paths are under the project root. Lines refer to the files before this change.

| File | Lines (from–to) | Anchor | Action | Description |
| ---- | --------------- | ------ | ------ | ----------- |
| `src/features/menu/components/ProductCard.tsx` | 31–100 | `ProductCard` | modify | Row layout, thumbnail on the right, "+" cue, plain price, new sold-out style |
| `src/features/menu/components/CategorySection.tsx` | 12–30 | `CategorySection` | modify | Remove `scroll-mt-32`, grid `md:2`, `gap-3`, smaller heading margin |
| `src/features/menu/components/CategoryNav.tsx` | 16–52 | `CategoryNav` | modify | 44px chips, keep the active chip in view, vertical sticky column at `lg` |
| `src/features/menu/pages/MenuPage.tsx` | 11–29 | `MenuPage` | modify | Tighter header and section spacing, smaller mobile title, two-column page grid at `lg` |
| `src/app/globals.css` | 127–130 | `html` in `@layer base` | modify | `scroll-padding-top: 5.5rem` from `lg` |
| `src/features/menu/components/MenuAwning.tsx` | 1–34 | `MenuAwning` | modify | Repeating SVG pattern, one path per stripe |
| `src/features/menu/hooks/useActiveCategory.ts` | 28–35 | `useActiveCategory` | modify | Select the last category at the bottom of the page (the manual check failed without it) |
| `src/features/menu/utils/categoryVisuals.ts` | 17–20 | `visuals.obleas` | modify | Softer icon color, in line with the other categories |
| `src/features/menu/components/ProductCard.test.tsx` | — | — | modify | Single control per card; sold-out card has none |
| `src/features/menu/components/CategoryNav.test.tsx` | — | — | modify | Active chip is scrolled into the row |

### Added

- Two `ProductCard` cases and two `CategoryNav` cases.
- No new files, dependencies, colors, fonts or UI copy.

### Removed

- Large 4:3 image tile, price pill, card hover lift (a hover shadow stays), `scroll-mt-32`.

## 5. Expected result

- At 375×812: at least 3 complete products on first load, and 4 after jumping to a category with enough
  products.
- Every available product shows a "+" and a price that reads as information, not as a button.
- Tapping a chip puts that category heading right under the nav, and its chip is highlighted and visible.
- Sold-out items are clearly marked and still readable.
- At 1280px: categories in a column on the left that stays visible while scrolling, products in two columns
  on the right, and round scallops on the awning.

## 6. Validation

- [x] `ProductCard.test.tsx`: an available product exposes exactly one button, named after the product
- [x] `ProductCard.test.tsx`: a sold-out product exposes no button and shows "Agotado"
- [x] `ProductCard.test.tsx`: existing price, heading and `aria-disabled` cases still pass
- [x] `CategoryNav.test.tsx`: when the active category changes, the list scrolls to show its chip
- [x] Manual 375×812: product counts from section 5; no horizontal page scroll
- [x] Manual: tap each chip; the heading lands under the nav and the right chip is highlighted, including
      "Bebidas" at the bottom of the page
- [x] Manual: 768px keeps the top chip bar; 1024px and 1280px show the category column, which stays visible
      while scrolling and lands each heading under the header
- [x] Manual: keyboard focus ring covers the whole row
- [ ] Manual: reduced motion on, no awning animation and no smooth scroll
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test:run`, `pnpm build` pass

Notes: checks ran through `node_modules/.bin` (`pnpm dev` stalled on lockfile verification). Reduced motion
was not toggled in the OS; both the animation and smooth scrolling are guarded by CSS media queries.
