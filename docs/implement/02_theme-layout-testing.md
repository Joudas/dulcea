# 02_theme-layout-testing

**Status:** done
**Roadmap phase:** Phase 1 — Frontend with mock data
**Date:** 2026-12-05

## 1. Problem

The app still looks like a blank shadcn starter: neutral gray palette, generic font, no header or
footer. There is also no way to run automated tests, so the logic coming in tasks 03–06 (prices, cart)
would be unverified.

## 2. Root cause

Task 01 only bootstrapped the project. Brand, layout, and test tooling were deliberately left for Phase 1.

## 3. Solution

1. **Upgrade Node** to the latest 24.x (≥ 24.15). Vitest 5 and jsdom 31 require it (Next.js testing
   guide, `node_modules/next/dist/docs/app/guides/testing/vitest.md`). Current local version: 24.13.0.
2. **Brand theme:** map the palette into shadcn's semantic CSS variables in `globals.css`. Components keep
   using `bg-primary`, `text-muted-foreground`, etc.; only the variable values change.
3. **Fonts:** a rounded display font for headings (Fredoka) and keep Geist for body text, via `next/font`.
4. **Layout:** `SiteHeader` and `SiteFooter` organisms in `shared/ui/organisms`. The header exposes an
   `actions` slot, so the cart button (task 05) can be injected from `app/layout.tsx` without `shared`
   importing `features`.
5. **Money formatting:** `formatCOP()` in `shared/lib`, used by every price on screen.
6. **Testing:** Vitest + Testing Library + jsdom, following the official Next.js guide. First tests:
   `formatCOP` and `SiteHeader`.

**Palette → shadcn variables (light mode only in v1):**

| Variable                 | Value     | Source token | Contrast check (WCAG AA ≥ 4.5)                   |
| ------------------------ | --------- | ------------ | ------------------------------------------------ |
| `--background`           | `#FAF3E7` | cream        | —                                                |
| `--foreground`           | `#212529` | ink          | ≈14 on cream ✅                                  |
| `--card`, `--popover`    | `#FFFDF8` | —            | —                                                |
| `--primary`              | `#7B3FA0` | grape        | —                                                |
| `--primary-foreground`   | `#FFFFFF` | —            | 6.9 on grape ✅                                  |
| `--accent`               | `#E8B04B` | wafer        | —                                                |
| `--accent-foreground`    | `#212529` | ink          | 7.9 on wafer ✅                                  |
| `--secondary`, `--muted` | `#EDE3D4` | cream-dark   | —                                                |
| `--muted-foreground`     | `#5C5248` | —            | 6.0 on cream-dark, 6.9 on cream ✅               |
| `--border`, `--input`    | `#E2D5C1` | —            | —                                                |
| `--ring`                 | `#7B3FA0` | grape        | —                                                |

Rule: **wafer (`accent`) is never used as text color on cream**; it fails contrast. Use it only as a
background with ink text (badges, highlights).

**Decisions:**

| Topic                | Decision                                         | Why                                                                                          |
| -------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Dark mode            | Out of scope in v1; `.dark` block left untouched | A shop menu is used in daylight; halves the design work                                      |
| Heading font         | Fredoka (Google Fonts via `next/font`)           | Rounded and playful, fits desserts; `next/font` self-hosts it (no runtime request to Google) |
| Header/cart coupling | `actions` slot prop on `SiteHeader`              | Keeps the rule `shared` never imports `features`                                             |
| Test runner          | Vitest (official Next.js setup)                  | Fast, same config style as Vite, roadmap decision 13                                         |
| Test env             | `jsdom`                                          | Needed for component tests                                                                   |

**Discarded:** a separate `brand-*` color set in `@theme` (two parallel color systems would drift from
shadcn components); Jest (slower, more config).

## 4. Changes

Line ranges refer to commit `8ac7557`.

| File                                          | Lines (from–to)   | Anchor           | Action | Description                                                                                                                                                                                                                                                                       |
| --------------------------------------------- | ----------------- | ---------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.nvmrc`                                      | 1                 | —                | modify | `24` → `24.23.0` (done during the pnpm migration on 2026-12-06)                                                                                                                                                                                                                   |
| `package.json`                                | `devDependencies` | `"@types/node"`  | modify | `^20` → `@types/node@24` (required by Vitest 5)                                                                                                                                                                                                                                   |
| `package.json`                                | `scripts`         | `"typecheck"`    | modify | Add `"test": "vitest"` and `"test:run": "vitest run"`                                                                                                                                                                                                                             |
| `vitest.config.mts`                           | —                 | —                | add    | `tsconfigPaths()`, `react()`, `environment: "jsdom"`, `setupFiles`, `include: ["src/**/*.test.{ts,tsx}"]`, and `resolve.alias` mapping `server-only` to an empty module (the real package throws outside Next.js, which would break tests of `server.ts` code in tasks 03 and 06) |
| `vitest.setup.ts`                             | —                 | —                | add    | `@testing-library/jest-dom/vitest` matchers + `cleanup` after each test                                                                                                                                                                                                           |
| `src/app/globals.css`                         | 51–84             | `:root`          | modify | Replace neutral values with the palette table above                                                                                                                                                                                                                               |
| `src/app/globals.css`                         | 12                | `--font-heading` | modify | `var(--font-sans)` → `var(--font-display)`                                                                                                                                                                                                                                        |
| `src/app/globals.css`                         | 120–130           | `@layer base`    | modify | `h1, h2, h3 { @apply font-heading; }`                                                                                                                                                                                                                                             |
| `src/app/layout.tsx`                          | 2, 7–15           | font setup       | modify | Add `Fredoka` with `variable: "--font-display"`                                                                                                                                                                                                                                   |
| `src/app/layout.tsx`                          | 22–33             | `RootLayout`     | modify | Render `SiteHeader`, `<main>`, `SiteFooter` around `children`                                                                                                                                                                                                                     |
| `src/app/page.tsx`                            | 1–9               | `HomePage`       | modify | Remove `<main>` wrapper (now in layout); keep placeholder text                                                                                                                                                                                                                    |
| `src/shared/ui/organisms/SiteHeader.tsx`      | —                 | —                | add    | Brand name link to `/` + `actions?: ReactNode` slot; sticky, cream background                                                                                                                                                                                                     |
| `src/shared/ui/organisms/SiteFooter.tsx`      | —                 | —                | add    | Fictional hours, city, WhatsApp link placeholder, "Proyecto de práctica" note                                                                                                                                                                                                     |
| `src/shared/ui/organisms/index.ts`            | —                 | —                | add    | Exports `SiteHeader`, `SiteFooter`                                                                                                                                                                                                                                                |
| `src/shared/lib/formatCOP.ts`                 | —                 | —                | add    | `Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 })`                                                                                                                                                                                    |
| `src/shared/lib/formatCOP.test.ts`            | —                 | —                | add    | Unit tests                                                                                                                                                                                                                                                                        |
| `src/shared/ui/organisms/SiteHeader.test.tsx` | —                 | —                | add    | Component test                                                                                                                                                                                                                                                                    |
| `src/shared/ui/organisms/.gitkeep`            | —                 | —                | remove | Folder no longer empty                                                                                                                                                                                                                                                            |
| `CLAUDE.md`                                   | `## Conventions`  | scripts line     | modify | Add `test` and `test:run`; run `test:run` before committing                                                                                                                                                                                                                       |

### Added

- Dev dependencies: `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`,
  `@testing-library/dom`, `@testing-library/jest-dom`, `vite-tsconfig-paths`, `@types/node@24`.
- Font: Fredoka (self-hosted by `next/font`).
- `formatCOP`, `SiteHeader`, `SiteFooter`.

### Removed

- Neutral gray theme values in `:root`.
- `src/shared/ui/organisms/.gitkeep`.

## 5. Expected result

- `http://localhost:3000` shows a cream page with a sticky header ("Dulce Antojo" in Fredoka, grape color)
  and a footer with fictional store info.
- The shadcn `Button` renders grape with white text.
- `pnpm test:run` runs and passes.

## 6. Validation

- [x] `node -v` ≥ 24.15.0 (24.23.0 via `nvm use`)
- [x] `formatCOP.test.ts`: `formatCOP(12000)` → contains `12.000` and `$`; `formatCOP(0)` → `$ 0` (exact string
      checked against `Intl` output, normalizing the non-breaking space); no decimals for `12500`
- [x] `SiteHeader.test.tsx`: renders the brand name as a link to `/`; renders whatever is passed in `actions`
- [x] Manual: header and footer visible at 375px and 1280px; no horizontal scroll
- [x] Contrast of `--muted-foreground` on `--muted` ≥ 4.5 (computed with the WCAG formula: 6.0)
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test:run`, `pnpm build` pass

## Concepts to study before approving

- Tailwind v4 `@theme` and CSS variables (no `tailwind.config.js` anymore).
- How shadcn semantic tokens (`primary`, `muted`, `accent`) map to CSS variables.
- `next/font`: why fonts are self-hosted and exposed as CSS variables.
- Vitest basics: `describe`, `it`, `expect`, and Testing Library queries (`getByRole`).
