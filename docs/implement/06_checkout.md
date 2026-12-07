# 06_checkout

**Status:** draft
**Roadmap phase:** Phase 1 — Frontend with mock data
**Date:** 2026-12-05
**Depends on:** 05

## 1. Problem

The customer has a cart but cannot send the order: there is no way to give their name, phone, and
whether they pick it up or want delivery. Without that, the worker still has to ask everything by chat.

## 2. Root cause

N/A. The checkout feature does not exist yet; the cart "Continuar" button has no destination.

## 3. Solution

Create the `checkout` feature with a form submitted to a **Server Action** that:

1. Validates the form with a Zod schema.
2. Receives the cart as `{ productId, selections, quantity }[]` only — **no prices**.
3. Loads the menu with `getMenu()` and **recomputes every price** with `calculateUnitPrice` from task 04.
4. Rejects unavailable products or invalid selections.
5. Returns a fake order number (`DA-` + 6 random alphanumeric characters) and redirects to the
   confirmation page. Nothing is stored yet; Phase 2 inserts into Supabase in this same action.

This applies the project rule _"Prices are always computed on the server"_ from day one, even with mock data.

**Form fields:**

| Field                             | Rule                                                                     | Shown when                                     |
| --------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------- |
| Nombre                            | required, 2–60 chars, trimmed                                            | always                                         |
| Teléfono                          | Colombian mobile: 10 digits starting with `3` (spaces allowed, stripped) | always                                         |
| Modalidad                         | `pickup` \| `delivery` (radio)                                           | always                                         |
| Dirección                         | required, 5–120 chars                                                    | delivery                                       |
| Barrio                            | required, 2–60 chars                                                     | delivery                                       |
| Indicaciones                      | optional, max 200 chars                                                  | delivery                                       |
| Notas del pedido                  | optional, max 200 chars                                                  | always                                         |
| Confirmo que soy mayor de 18 años | must be checked                                                          | cart contains a product with `containsAlcohol` |

Totals shown: subtotal, delivery fee (only for delivery), total. Payment note: "Pagas al recibir o al recoger".

**Decisions:**

| Topic             | Decision                                                                                                                   | Why                                                                                    |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Route             | `/pedido` (checkout) and `/pedido/confirmado` (confirmation)                                                               | UI is in Spanish, so user-facing URLs are too                                          |
| Form handling     | Server Action + `useActionState` + Zod (no form library)                                                                   | Recommended pattern in the Next.js forms guide (`guides/forms.md`); fewer dependencies |
| Schema            | Discriminated union on `fulfillment` (`pickup` / `delivery`)                                                               | Address fields required only for delivery, enforced by the type system                 |
| Client validation | Native HTML attributes (`required`, `pattern`, `maxLength`) for instant feedback; Zod on the server is the source of truth | Never trust the client                                                                 |
| Cart payload      | Hidden input with JSON of `ConfiguredItem[]`, parsed and validated with Zod on the server                                  | Simple; validated like any other input                                                 |
| Delivery fee      | Constant `DELIVERY_FEE = 5000` (COP) in `features/checkout/config.ts`                                                      | **Assumption**: value is an open question in the roadmap                               |
| Empty cart        | `/pedido` shows an empty state with a link back to the menu                                                                | Avoids an empty form                                                                   |
| After success     | Clear the cart, then redirect                                                                                              | Avoids duplicate orders on back navigation                                             |
| Confirmation data | Order number via search param `?numero=DA-XXXXXX`                                                                          | No database yet; Phase 2 replaces this with a tracking token page                      |
| Age check         | Server re-checks: alcohol in cart + checkbox not sent → error                                                              | Same rule as prices                                                                    |

**Discarded:** React Hook Form (another library to learn now; the native pattern is enough for one form);
sending the WhatsApp message (decision 1 chose the internal panel); trusting client totals.

## 4. Changes

Line ranges refer to the commit where 05 is merged.

| File                                                              | Lines (from–to)    | Anchor                                 | Action | Description                                                                                                                           |
| ----------------------------------------------------------------- | ------------------ | -------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/checkout/config.ts`                                 | —                  | `DELIVERY_FEE`                         | add    | Flat fee constant                                                                                                                     |
| `src/features/checkout/schemas/checkoutSchema.ts`                 | —                  | `checkoutSchema`, `cartPayloadSchema`  | add    | Zod schemas (discriminated union, phone regex, cart items)                                                                            |
| `src/features/checkout/schemas/checkoutSchema.test.ts`            | —                  | —                                      | add    | Schema tests                                                                                                                          |
| `src/features/checkout/services/priceOrder.ts`                    | —                  | `priceOrder(menu, items, fulfillment)` | add    | Pure: recomputes line totals, subtotal, fee, total; returns errors for unavailable/invalid items and alcohol flag                     |
| `src/features/checkout/services/priceOrder.test.ts`               | —                  | —                                      | add    | Pricing tests (core of this task)                                                                                                     |
| `src/features/checkout/actions/placeOrder.ts`                     | —                  | `placeOrder(prevState, formData)`      | add    | `"use server"`; validate → `getMenu()` → `priceOrder` → age check → order number → `redirect`                                         |
| `src/features/checkout/actions/placeOrder.test.ts`                | —                  | —                                      | add    | Action tests with `vi.mock` for `getMenu`, `next/navigation` (`redirect`)                                                             |
| `src/features/checkout/components/CheckoutFormContainer.tsx`      | —                  | —                                      | add    | `"use client"`; `useActionState`, reads cart, shows field errors, pending state                                                       |
| `src/features/checkout/components/FulfillmentFields.tsx`          | —                  | —                                      | add    | Presentational: radio + conditional address fields                                                                                    |
| `src/features/checkout/components/OrderSummary.tsx`               | —                  | —                                      | add    | Presentational: lines, subtotal, fee, total                                                                                           |
| `src/features/checkout/components/CheckoutFormContainer.test.tsx` | —                  | —                                      | add    | Interaction tests                                                                                                                     |
| `src/features/checkout/pages/CheckoutPage.tsx`                    | —                  | —                                      | add    | Layout: summary + form, empty state                                                                                                   |
| `src/features/checkout/pages/ConfirmationPage.tsx`                | —                  | —                                      | add    | Shows order number, "Te contactaremos por WhatsApp para confirmar", link to menu; inside `<Suspense>` because it reads `searchParams` |
| `src/features/checkout/index.ts`                                  | —                  | —                                      | add    | Client-safe exports (pages, components, types)                                                                                        |
| `src/features/checkout/server.ts`                                 | —                  | —                                      | add    | `import "server-only"`; exports `placeOrder`, `priceOrder`                                                                            |
| `src/app/pedido/page.tsx`                                         | —                  | —                                      | add    | Thin route → `CheckoutPage`                                                                                                           |
| `src/app/pedido/confirmado/page.tsx`                              | —                  | —                                      | add    | Thin route → `ConfirmationPage`                                                                                                       |
| `src/features/cart/components/CartSheet.tsx`                      | "Continuar" button | `CartSheet`                            | modify | Link to `/pedido`                                                                                                                     |
| `src/shared/ui/atoms/`                                            | —                  | —                                      | add    | `pnpm dlx shadcn@latest add input textarea field`                                                                                     |

### Added

- `checkout` feature, routes `/pedido` and `/pedido/confirmado`.
- shadcn `input`, `textarea`, `field`.

### Removed

- Nothing.

## 5. Expected result

- From the cart, "Continuar" opens `/pedido` with the order summary and the form.
- Choosing "Domicilio" shows the address fields and adds $ 5.000 to the total.
- With a michelada in the cart, the age checkbox appears and is required.
- Submitting valid data clears the cart and shows `/pedido/confirmado?numero=DA-XXXXXX`.
- Invalid data shows a message under each wrong field without losing what was typed.

## 6. Validation

- [ ] `checkoutSchema.test.ts`: valid pickup; valid delivery; delivery without address → error; phone
      `3001234567` ok, `300 123 4567` ok (normalized), `1234567890` error, 9 digits error; name of 1 char error
- [ ] `priceOrder.test.ts`: totals match `calculateUnitPrice` × quantity; delivery adds `DELIVERY_FEE`,
      pickup does not; unavailable product → error; unknown product → error; **a `price` field injected in
      the payload is ignored**; alcohol flag true when any line contains alcohol
- [ ] `placeOrder.test.ts`: invalid form returns field errors and the submitted values; alcohol in cart
      without age confirmation → error; valid input calls `redirect` with an order number matching `^DA-[A-Z0-9]{6}$`
- [ ] `CheckoutFormContainer.test.tsx`: address fields appear only for delivery; age checkbox appears only with alcohol
- [ ] Manual: full flow on a phone (375px): menu → customize → cart → checkout → confirmation
- [ ] Manual: change a price in DevTools / the hidden cart payload → the server total does not change
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test:run`, `pnpm build` pass
- [ ] Phase 1 "Done when" from the roadmap is met: the full customer flow works on a phone

## Concepts to study before approving

- Server Actions: what runs where, and why they are public endpoints (anyone can call them).
- `useActionState` and progressive enhancement (the form works before JS loads).
- Zod discriminated unions.
- Why the server recomputes prices even when the client already shows them.
