# 05_cart

**Status:** draft
**Roadmap phase:** Phase 1 — Frontend with mock data
**Date:** 2026-12-05
**Depends on:** 04

## 1. Problem

Customers can configure one product, but they cannot collect several products into one order or keep
them if they reload the page.

## 2. Root cause

N/A. The cart feature does not exist yet; the customizer's `onAdd` from task 04 does nothing.

## 3. Solution

Create the `cart` feature:

1. **Zustand store** (`cartStore.ts`) holding `CartLine[]`, persisted to `localStorage`.
2. **Cart button** in the header (via the `actions` slot from task 02) with an item-count badge.
3. **Cart sheet** (side panel): lines with selected options, quantity stepper, remove, subtotal, and a
   "Continuar" button linking to the checkout route (task 06).
4. Connect `ProductCustomizerContainer.onAdd` to `addItem`.

**Store shape:**

```ts
type CartLine = ConfiguredItem & { lineId: string }; // ConfiguredItem from @/features/menu

type CartState = {
  lines: CartLine[];
  addItem: (item: ConfiguredItem) => void; // merges with an identical line
  setQuantity: (lineId: string, quantity: number) => void; // 0 removes the line
  removeLine: (lineId: string) => void;
  clear: () => void;
};
```

**The cart stores IDs and quantities, never prices or names.** Display data (name, unit price) is derived
by looking up the product in the menu and calling `calculateUnitPrice`. If the menu changes, the cart shows
the current price, not a stale one.

**Decisions:**

| Topic                                  | Decision                                                                                                                                  | Why                                                                                                  |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| State library                          | Zustand, one store in `features/cart/store/`                                                                                              | Skill rule; tiny API                                                                                 |
| Persistence                            | `persist` middleware, key `dulce-antojo-cart`, `version: 1`                                                                               | Survives reloads; version allows future migrations                                                   |
| Hydration                              | `skipHydration: true` + `persist.rehydrate()` in a `CartHydrator` client component mounted in `AppProviders`                              | Avoids server/client HTML mismatch (server has no `localStorage`) — Zustand docs, persist middleware |
| Persisted data validation              | Validate the stored value with Zod on rehydrate; drop invalid data                                                                        | Zustand docs warn `createJSONStorage` does not validate; `localStorage` can be tampered with         |
| Line identity                          | `lineId` = stable key from `productId` + sorted selections                                                                                | Adding the same configuration twice increases quantity instead of duplicating                        |
| Unknown/sold-out products after reload | Lines whose product is missing or unavailable are shown with a warning and excluded from the subtotal; "Continuar" disabled until removed | The menu can change between visits                                                                   |
| Menu data on the client                | `MenuPage` passes the `Menu` to a client `MenuProvider` (context) so cart components can look up products                                 | No extra request; one source of truth                                                                |
| Overlay                                | shadcn `Sheet` from the right                                                                                                             | Standard cart pattern                                                                                |

**Discarded:** React Context + `useReducer` for the cart (more boilerplate, re-renders the whole tree);
storing prices in the cart (stale and tamperable).

## 4. Changes

Line ranges refer to the commit where 04 is merged.

| File                                                   | Lines (from–to)    | Anchor                    | Action | Description                                                                                          |
| ------------------------------------------------------ | ------------------ | ------------------------- | ------ | ---------------------------------------------------------------------------------------------------- |
| `src/features/cart/types/cart.types.ts`                | —                  | —                         | add    | `CartLine`, `CartState`                                                                              |
| `src/features/cart/utils/lineId.ts`                    | —                  | `createLineId`            | add    | Stable key from product + sorted selections                                                          |
| `src/features/cart/utils/lineId.test.ts`               | —                  | —                         | add    | Unit tests                                                                                           |
| `src/features/cart/store/cartStore.ts`                 | —                  | `useCartStore`            | add    | Zustand + persist (`skipHydration`, `version`, Zod-validated merge)                                  |
| `src/features/cart/store/cartStore.test.ts`            | —                  | —                         | add    | Store tests                                                                                          |
| `src/features/cart/hooks/useCartSummary.ts`            | —                  | —                         | add    | Derives lines with name, unit price, line total, subtotal, item count, invalid lines                 |
| `src/features/cart/hooks/useCartSummary.test.ts`       | —                  | —                         | add    | Derivation tests                                                                                     |
| `src/features/cart/components/CartHydrator.tsx`        | —                  | —                         | add    | `"use client"`; calls `useCartStore.persist.rehydrate()` on mount                                    |
| `src/features/cart/components/CartButtonContainer.tsx` | —                  | —                         | add    | Reads item count, opens the sheet                                                                    |
| `src/features/cart/components/CartSheet.tsx`           | —                  | —                         | add    | Presentational list + subtotal + "Continuar"                                                         |
| `src/features/cart/components/CartLineItem.tsx`        | —                  | —                         | add    | Presentational: name, options, stepper (reuses `QuantityStepper` → move it to `shared/ui/molecules`) |
| `src/features/cart/index.ts`                           | —                  | —                         | add    | Exports `CartButtonContainer`, `CartHydrator`, `useCartStore`, `useCartSummary`, types               |
| `src/features/menu/components/QuantityStepper.tsx`     | whole file         | `QuantityStepper`         | remove | Moved to `src/shared/ui/molecules/QuantityStepper.tsx` (now used by 2 features)                      |
| `src/shared/ui/molecules/QuantityStepper.tsx`          | —                  | —                         | add    | Moved from `menu`                                                                                    |
| `src/features/menu/components/MenuProvider.tsx`        | —                  | `MenuProvider`, `useMenu` | add    | Client context with the `Menu`                                                                       |
| `src/features/menu/pages/MenuPage.tsx`                 | return block       | `MenuPage`                | modify | Wrap content in `MenuProvider`                                                                       |
| `src/features/menu/components/ProductCard.tsx`         | `onAdd` handler    | `ProductCard`             | modify | `onAdd` → `useCartStore.getState().addItem` + toast "Agregado al carrito"                            |
| `src/app/_providers/AppProviders.tsx`                  | 8–10               | `AppProviders`            | modify | Render `<CartHydrator />` and the toast viewport                                                     |
| `src/app/layout.tsx`                                   | `SiteHeader` usage | `RootLayout`              | modify | `actions={<CartButtonContainer />}`                                                                  |
| `src/shared/ui/atoms/`                                 | —                  | —                         | add    | `pnpm dlx shadcn@latest add sheet toast` (Base UI uses `toast`, not `sonner`)                        |

> Note: `MenuProvider` lives in `menu` but the cart sheet renders in the layout, outside `MenuPage`. During
> implementation, decide whether `MenuProvider` moves up to the root layout (calling `getMenu()` there).
> This is the expected place for that change; record the choice in this document.

### Added

- Dependencies: `zustand`, `zod`.
- `cart` feature, `MenuProvider`, shadcn `sheet` and `toast`.

### Removed

- `QuantityStepper` from `features/menu` (moved to `shared/ui/molecules`).

## 5. Expected result

- Adding a product shows a toast and the header badge increases.
- The cart sheet lists each line with its options, lets you change quantity or remove, and shows the subtotal.
- Reloading the page keeps the cart.
- Adding the same product with the same options twice shows one line with quantity 2.

## 6. Validation

- [ ] `lineId.test.ts`: same product + same options in different order → same id; different options → different id
- [ ] `cartStore.test.ts`: `addItem` merges identical lines; `setQuantity(id, 0)` removes; quantity clamps
      at 20; `clear` empties; persisted state with an invalid shape is discarded on rehydrate
- [ ] `useCartSummary.test.ts`: subtotal = sum of line totals using current menu prices; unknown product
      → listed in `invalidLines` and excluded from subtotal
- [ ] Manual: add items, reload, cart is still there; no hydration warning in the console
- [ ] Manual: edit `localStorage` by hand with garbage → app loads with an empty cart, no crash
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test:run`, `pnpm build` pass

## Concepts to study before approving

- Global client state vs server state, and why Zustand is used only for the cart.
- Hydration and why reading `localStorage` during the server render breaks it.
- Derived state: store the minimum (IDs), compute the rest.
- Never trust data from the browser (`localStorage` included).

## Implementation decisions

- `MenuProvider` is mounted from the root layout (`getMenu()` there, passed to `AppProviders`), not from
  `MenuPage`, because the cart sheet renders in the header.
- `menu` does not import `cart` (that would be a circular feature dependency). `MenuProvider` takes an
  `onAddItem` prop and `AppProviders` connects it to `addItem` and the toast.
