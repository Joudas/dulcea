# 04_product-customization

**Status:** draft
**Roadmap phase:** Phase 1 — Frontend with mock data
**Date:** 2026-12-05
**Depends on:** 03

## 1. Problem

Customers cannot choose size or toppings, so they cannot know the real price of what they want.
Today the worker computes it by hand in the chat, which causes mistakes.

## 2. Root cause

N/A. Product cards from task 03 are read-only.

## 3. Solution

1. **Pricing domain logic** as pure functions in `features/menu/utils/pricing.ts`:
   - `validateSelections(product, selections)` → list of errors (missing required group, too many
     options, unavailable option, option not in group).
   - `calculateUnitPrice(product, selections)` → `basePrice + sum(priceDelta)`; throws on invalid selections.
     These same functions run on the server in task 06 to **recompute** the price. The client total is
     display only.
2. **Product dialog** (`ProductCustomizer`): opened from a product card. Radio group for `single` groups,
   checkboxes for `multiple` groups (disabled when `maxSelections` is reached), quantity stepper (1–20),
   live total, and an "Agregar" button disabled until selections are valid.
3. Until task 05 exists, "Agregar" calls an `onAdd(item)` prop; the dialog just closes. Task 05 connects
   it to the cart.

**Selection shape (shared by dialog, cart, and checkout):**

```ts
type Selection = { groupId: string; optionIds: string[] };
type ConfiguredItem = {
  productId: string;
  selections: Selection[];
  quantity: number;
};
```

**Decisions:**

| Topic                    | Decision                                                                                                                              | Why                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Where pricing lives      | `features/menu/utils/pricing.ts`, exported from `index.ts`                                                                            | It is menu domain logic; cart and checkout import it via the public API |
| Overlay component        | shadcn `Dialog` on desktop, `Drawer` (bottom sheet) on mobile                                                                         | Bottom sheets are easier to use with one thumb                          |
| Default selections       | Pre-select the first available option of required single groups                                                                       | Fewer taps; the price shown is never "incomplete"                       |
| Max quantity             | 20 per line                                                                                                                           | Prevents accidental huge orders; confirm with the "shop" later          |
| Sold-out product         | Card not clickable, no dialog                                                                                                         | Nothing to customize                                                    |
| Container-presentational | `ProductCustomizerContainer` (client, holds selection state) + `OptionGroupField`, `QuantityStepper`, `PriceSummary` (presentational) | Skill rule                                                              |

**Discarded:** a product detail page per product (more navigation for a small menu); storing the
computed price in the item (prices must come from the source of truth).

## 4. Changes

Line ranges refer to the commit where 03 is merged.

| File                                                               | Lines (from–to) | Anchor                                                             | Action | Description                                                                            |
| ------------------------------------------------------------------ | --------------- | ------------------------------------------------------------------ | ------ | -------------------------------------------------------------------------------------- |
| `src/features/menu/types/menu.types.ts`                            | end of file     | —                                                                  | modify | Add `Selection`, `ConfiguredItem`, `SelectionError`                                    |
| `src/features/menu/utils/pricing.ts`                               | —               | `validateSelections`, `calculateUnitPrice`, `getDefaultSelections` | add    | Pure functions                                                                         |
| `src/features/menu/utils/pricing.test.ts`                          | —               | —                                                                  | add    | Unit tests (core of this task)                                                         |
| `src/features/menu/components/ProductCustomizerContainer.tsx`      | —               | —                                                                  | add    | `"use client"`; selection + quantity state; calls `onAdd`                              |
| `src/features/menu/components/OptionGroupField.tsx`                | —               | —                                                                  | add    | Radio group or checkbox list, shows `+ $ 2.000` per option, "Agotado" options disabled |
| `src/features/menu/components/QuantityStepper.tsx`                 | —               | —                                                                  | add    | − / value / + with `aria-label`s, clamps 1–20                                          |
| `src/features/menu/components/PriceSummary.tsx`                    | —               | —                                                                  | add    | Unit price × quantity = total                                                          |
| `src/features/menu/components/ProductCustomizerContainer.test.tsx` | —               | —                                                                  | add    | Interaction tests                                                                      |
| `src/features/menu/components/ProductCard.tsx`                     | whole component | `ProductCard`                                                      | modify | Becomes the trigger that opens the customizer (available products only)                |
| `src/features/menu/index.ts`                                       | exports         | —                                                                  | modify | Export pricing functions, `Selection`, `ConfiguredItem`, `ProductCustomizerContainer`  |
| `src/shared/hooks/useMediaQuery.ts`                                | —               | —                                                                  | add    | Picks Dialog vs Drawer                                                                 |
| `src/shared/ui/atoms/`                                             | —               | —                                                                  | add    | `pnpm dlx shadcn@latest add dialog drawer radio-group checkbox label`                  |

### Added

- Pricing functions, customizer components, `useMediaQuery`.
- shadcn `dialog`, `drawer`, `radio-group`, `checkbox`, `label`.

### Removed

- Nothing.

## 5. Expected result

- Tapping an available product opens a bottom sheet (mobile) or dialog (desktop).
- Choosing "Grande" + 2 toppings updates the total instantly.
- The "Agregar" button shows the total (e.g. "Agregar · $ 15.000") and is disabled while a required group is empty.

## 6. Validation

- [ ] `pricing.test.ts`:
  - base price only when no options have `priceDelta`
  - base + size + 2 toppings = expected integer
  - missing required group → error
  - more than `maxSelections` → error
  - unavailable option → error
  - option id from another group → error
  - two options in a `single` group → error
  - `calculateUnitPrice` throws on invalid input
- [ ] `ProductCustomizerContainer.test.tsx`: changing size updates the total; the 6th topping checkbox is
      disabled when max is 5; quantity cannot go below 1 or above 20; `onAdd` receives `ConfiguredItem` with no price field
- [ ] Manual: works with keyboard only (Tab, Space, Esc closes)
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test:run`, `pnpm build` pass

## Concepts to study before approving

- Pure functions and why business rules should not live inside components.
- Controlled inputs and lifting state up.
- Why the client price is only a preview (preparation for task 06 and Phase 2).
