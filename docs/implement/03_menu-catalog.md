# 03_menu-catalog

**Status:** done
**Roadmap phase:** Phase 1 — Frontend with mock data
**Date:** 2026-12-05
**Depends on:** 02

## 1. Problem

Customers cannot see what the shop sells or how much it costs. Today that information lives in chats.

## 2. Root cause

N/A. The menu feature does not exist yet.

## 3. Solution

Create the `menu` feature with **typed mock data shaped like the future database** (Phase 2), a
server-only service that returns it, and a menu page grouped by category.

The key idea: pages never import the mock data directly. They call `getMenu()` from
`@/features/menu/server`. In Phase 2 only the body of `getMenu()` changes (mock → Supabase); no
component changes.

**Domain types (`features/menu/types/menu.types.ts`):**

```ts
type Category = { id: string; slug: string; name: string; sortOrder: number };

type Option = {
  id: string;
  name: string;
  priceDelta: number;
  isAvailable: boolean;
};

type OptionGroup = {
  id: string;
  name: string; // e.g. "Tamaño", "Toppings"
  selection: "single" | "multiple";
  required: boolean;
  maxSelections: number | null; // null = no limit (multiple only)
  options: Option[];
};

type Product = {
  id: string;
  categoryId: string;
  slug: string;
  name: string;
  description: string;
  basePrice: number; // integer COP, never floats
  isAvailable: boolean; // false = "Agotado"
  containsAlcohol: boolean; // drives the age check in task 06
  imageUrl: string | null;
  optionGroups: OptionGroup[];
};

type Menu = { categories: (Category & { products: Product[] })[] };
```

**Mock catalog (fictional names, realistic COP prices):**

| Category         | Products (examples)                                                                     | Option groups                                  |
| ---------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Obleas           | Oblea clásica, Oblea especial, Oblea de la casa                                         | Toppings (multiple, max 5)                     |
| Fresas con crema | Fresas clásicas, Fresas con helado                                                      | Tamaño (single, required), Toppings (multiple) |
| Micheladas       | Michelada clásica (alcohol), Michelada de frutas (alcohol), Soda michelada (no alcohol) | Tamaño (single, required), Escarchado (single) |
| Bebidas          | Malteada, Limonada                                                                      | Tamaño (single, required)                      |

At least one product with `isAvailable: false` and one option with `isAvailable: false` to exercise the UI.
Final product list and prices are open (roadmap "Open questions"); the mock is a placeholder.

**Images:** no real photos. `imageUrl: null` everywhere; the card shows a placeholder tile (category
color + lucide icon). Real images are decided later.

**Decisions:**

| Topic                    | Decision                                                                                                 | Why                                                                                                                                                                     |
| ------------------------ | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route                    | `/` is the menu                                                                                          | Customers come to order; no landing page needed in v1                                                                                                                   |
| Data access              | `getMenu()` in `services/`, exported from `server.ts`                                                    | Same call site in Phase 2                                                                                                                                               |
| Caching                  | `getMenu()` uses `"use cache"` + `cacheLife("hours")`                                                    | With Cache Components, async data must be cached or wrapped in `<Suspense>`; the menu is shared by all users, so caching fits (Next docs: `getting-started/caching.md`) |
| Money                    | Integer COP                                                                                              | Avoids float rounding bugs                                                                                                                                              |
| Category navigation      | Horizontal sticky chips that scroll to each section (anchor links)                                       | Works without JS; good on mobile                                                                                                                                        |
| Container-presentational | `MenuPage` (Server Component, container) fetches; `CategorySection` and `ProductCard` are presentational | Skill rule                                                                                                                                                              |

**Discarded:** one route per category (more navigation, slower on mobile); fetching in a Client
Component (no need: the menu is the same for everyone).

## 4. Changes

Line ranges refer to the commit where 02 is merged.

| File                                                | Lines (from–to) | Anchor                            | Action | Description                                                                                                                                       |
| --------------------------------------------------- | --------------- | --------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/menu/types/menu.types.ts`             | —               | —                                 | add    | Types above                                                                                                                                       |
| `src/features/menu/data/menu.mock.ts`               | —               | —                                 | add    | Mock catalog                                                                                                                                      |
| `src/features/menu/utils/buildMenu.ts`              | —               | `buildMenu(categories, products)` | add    | Pure: groups products by category and sorts by `sortOrder`. Tested directly, because `cacheLife()` from `next/cache` does not run outside Next.js |
| `src/features/menu/utils/getStartingPrice.ts`      | —               | `getStartingPrice(product)`       | add    | Pure: base price + cheapest available option of each required single group ("Desde" price)                                                     |
| `src/features/menu/utils/categoryVisuals.ts`       | —               | `getCategoryVisual(slug)`         | add    | Placeholder tile color + lucide icon per category                                                                                                 |
| `src/features/menu/services/menuService.ts`         | —               | `getMenu()`                       | add    | `"use cache"` + `cacheLife("hours")`; returns `buildMenu(mockCategories, mockProducts)`                                                           |
| `src/features/menu/utils/buildMenu.test.ts`         | —               | —                                 | add    | Unit tests on `buildMenu` + mock data integrity                                                                                                   |
| `src/features/menu/components/ProductCard.tsx`      | —               | —                                 | add    | Presentational: name, description, "desde" price via `formatCOP`, "Agotado" badge, placeholder image                                              |
| `src/features/menu/components/CategorySection.tsx`  | —               | —                                 | add    | Presentational: heading with `id={slug}` + product grid (1 col mobile, 2 tablet, 3 desktop)                                                       |
| `src/features/menu/components/CategoryNav.tsx`      | —               | —                                 | add    | Presentational: sticky chips linking to `#slug`                                                                                                   |
| `src/features/menu/components/ProductCard.test.tsx` | —               | —                                 | add    | Component tests                                                                                                                                   |
| `src/features/menu/pages/MenuPage.tsx`              | —               | —                                 | add    | Async Server Component: `await getMenu()` → nav + sections                                                                                        |
| `src/features/menu/index.ts`                        | —               | —                                 | add    | Client-safe exports: types, presentational components                                                                                             |
| `src/features/menu/server.ts`                       | —               | —                                 | add    | `import "server-only"`; exports `getMenu`, `MenuPage`                                                                                             |
| `src/app/page.tsx`                                  | all             | `HomePage`                        | modify | Thin: `export { MenuPage as default } from "@/features/menu/server"` (or a wrapper that renders it)                                               |
| `src/shared/ui/atoms/`                              | —               | —                                 | add    | `pnpm dlx shadcn@latest add badge card`                                                                                                           |
| `src/features/.gitkeep`                             | —               | —                                 | remove | Folder no longer empty                                                                                                                            |

### Added

- `menu` feature (types, mock data, service, components, page).
- shadcn `badge`, `card`.

### Removed

- Placeholder "próximamente" page.

### Implementation notes

- `ProductCard` uses `role="group"` (not `article`): `aria-disabled` is not a supported attribute of `article` (jsx-a11y lint).
- `pnpm build`: `/` is static (`○`), revalidate 1h, expire 1d.

## 5. Expected result

- `/` shows the menu grouped into 4 categories with sticky chips to jump between them.
- Each card shows name, short description, starting price in COP (e.g. "Desde $ 8.000") and a placeholder image.
- Sold-out products are visible but dimmed with an "Agotado" badge.

## 6. Validation

- [x] `buildMenu.test.ts`: categories come sorted by `sortOrder`; every product belongs to an existing
      category; every `basePrice` and `priceDelta` is a non-negative integer; every `single` + `required`
      group has at least one available option
- [x] `ProductCard.test.tsx`: shows formatted price; shows "Agotado" and `aria-disabled` when `isAvailable` is false
- [x] Manual: chips scroll to the right section at 375px; no layout shift when images are missing
- [x] `pnpm build` output marks `/` as static/prerendered
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test:run` pass

## Concepts to study before approving

- Async Server Components and why they can `await` data directly.
- Cache Components: `"use cache"`, `cacheLife`, and when `<Suspense>` is needed instead.
- Why the mock data is shaped like the future database (swap the source, not the UI).
- Note: Vitest cannot render async Server Components; `MenuPage` is covered by E2E in Phase 6.
