# Dulce Antojo — Roadmap

A practice web app for a fictional dessert shop (wafers, micheladas, strawberries & cream).
Customers browse the menu and order for pickup or delivery; staff manage orders live from a panel;
the owner sees sales and exports them to Excel. Built stage by stage to learn a modern full-stack workflow.

> Inspired by a real small business that only has a contact link page. No real logo, name, or exact
> products are used. Only the color palette is borrowed (approximated).

## Quick path (start here)

1. **Phase 0** — create the repo, run Next.js locally, push to GitHub. _(1 sitting)_
2. **Phase 1** — static menu + cart + checkout UI with mock data. _(first demo you can show)_
3. **Phase 2** — real data in Supabase, staff login, live orders panel.
4. Then: business accounts → AI chat → Docker → CI/CD + cloud → security audit.

**Anti-abandonment rule:** every phase ends with something you can open in a browser and show.
Small commits, one visible win per sitting. Never leave the app broken at the end of a session.

---

## Decisions

| #   | Topic                     | Decision                                                                                                                                |
| --- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Order flow                | Cart → order lands in an internal panel → staff move it through `received → preparing → ready → delivered`. Payment on delivery/pickup. |
| 2   | Customer account          | Not required. Customer orders with name + phone and tracks the order via a unique link. Only staff log in.                              |
| 3   | Roles                     | `employee` (manage orders) and `admin` (plus menu, accounts, staff).                                                                    |
| 4   | Fulfillment               | Pickup in store + delivery with a flat fee.                                                                                             |
| 5   | Menu model                | Product + option groups (required size, multi-select toppings with extra price).                                                        |
| 6   | Availability              | Store open/closed toggle + opening hours + per-product "sold out".                                                                      |
| 7   | Order status for customer | Real-time tracking page (Supabase Realtime) behind the unique link.                                                                     |
| 8   | Alcohol                   | Age confirmation when ordering alcoholic items + notice that ID is checked on delivery.                                                 |
| 9   | Business accounts         | Admin dashboard: sales by day/range, top products, average ticket, `.xlsx` export.                                                      |
| 10  | AI chat audience          | Public customer assistant about the menu (RAG over products + FAQ).                                                                     |
| 11  | AI provider               | Gemini for chat and embeddings; pgvector in Supabase.                                                                                   |
| 12  | Deployment                | Docker image on Google Cloud Run.                                                                                                       |
| 13  | Testing                   | Vitest + Testing Library, Playwright E2E, RLS policy tests.                                                                             |
| 14  | Language                  | UI in Spanish; code, commits, and docs in English.                                                                                      |
| 15  | Brand                     | Fictional name "Dulce Antojo", palette approximated from the reference page.                                                            |
| 16  | Level                     | Basic React and SQL; Next.js is new. Learn concepts before each phase.                                                                  |
| 17  | Pace                      | No deadline. Short, visible milestones to keep momentum.                                                                                |
| 18  | Location                  | `~/Documents/Proyects/dulce-antojo`                                                                                                     |
| 19  | Out of scope (v1)         | Online payments, loyalty/coupons, multiple branches, native mobile app, e-invoicing.                                                    |

### Palette (approximate, refine in Phase 1)

| Token        | Hex       | Use                         |
| ------------ | --------- | --------------------------- |
| `cream`      | `#FAF3E7` | Page background             |
| `cream-dark` | `#EDE3D4` | Cards, gradient end         |
| `grape`      | `#7B3FA0` | Primary (buttons, links)    |
| `wafer`      | `#E8B04B` | Accent (badges, highlights) |
| `ink`        | `#212529` | Text                        |

Check contrast (WCAG AA) before locking these in.

---

## Phase 0 — Setup

**Goal:** an empty app running locally and on GitHub.

- [ ] `git init`, create a GitHub repo, add `.gitignore` and `README.md`
- [ ] Create the Next.js app (latest stable, App Router, TypeScript, Tailwind, ESLint)
- [ ] Initialize shadcn/ui
- [ ] Add Prettier and an `.editorconfig`
- [ ] First Conventional Commit: `chore: bootstrap next.js app`

**Learn first:** what the App Router is, Server vs Client Components, the `app/` folder conventions.

**Done when:** `npm run dev` shows the default page and the repo is on GitHub.

## Phase 1 — Frontend with mock data

**Goal:** a customer can browse the menu, customize a product, build a cart, and reach checkout. No backend yet.

- [ ] Theme: palette tokens in Tailwind + shadcn theme, fonts, layout (header, footer)
- [ ] Mock data in `src/features/menu/data` (categories, products, option groups)
- [ ] Menu page: categories, product cards, "sold out" badge
- [ ] Product dialog: required size + toppings, live price
- [ ] Cart (client state + `localStorage`), cart drawer
- [ ] Checkout form: name, phone, pickup/delivery, address when delivery, age check when needed. Validate with Zod
- [ ] Order confirmation page (fake order for now)
- [ ] Mobile first: test at 375px
- [ ] First tests with Vitest: price calculation, cart reducer

**Learn first:** routing and layouts, when a component must be `"use client"`, forms + Zod.

**Done when:** you can run the full customer flow on your phone.

**Suggested structure (screaming architecture):**

```
src/
  app/                 # routes only (thin)
  features/
    menu/              # components, data, domain logic
    cart/
    checkout/
    orders/            # staff panel (Phase 2)
    reports/           # business accounts (Phase 3)
    assistant/         # AI chat (Phase 4)
  shared/              # ui primitives, utils, config
```

## Phase 2 — Supabase: data, auth, RLS, live orders

**Goal:** real menu and orders in the database; staff log in and manage orders live.

- [ ] Supabase project + local dev with the Supabase CLI; migrations in the repo
- [ ] Tables: `categories`, `products`, `option_groups`, `options`, `orders`, `order_items`, `order_item_options`, `profiles` (role), `store_settings`
- [ ] Seed script with fictional products
- [ ] RLS:
  - public can read the active menu and store settings
  - customers **never** insert into tables directly: orders go through a server action / RPC that **recomputes prices server-side**
  - order tracking reads by an unguessable token only
  - `employee` reads and updates orders; `admin` also manages menu and staff
- [ ] Staff login (Supabase Auth, email + password), protected `/panel` routes
- [ ] Orders panel: columns by status, Realtime updates, sound/visual alert on new order
- [ ] Customer tracking page with Realtime status
- [ ] Admin: CRUD for menu, sold-out toggle, open/closed + hours
- [ ] Tests: RLS policies (anon vs employee vs admin), order creation logic

**Learn first:** relational modeling, how RLS evaluates per row, why the client must never send prices.

**Done when:** an order placed on your phone appears instantly in the panel on your laptop.

## Phase 3 — Business accounts

**Goal:** the owner understands the business at a glance.

- [ ] Dashboard (admin only): sales today / range, order count, average ticket, top products
- [ ] Charts (shadcn charts)
- [ ] `.xlsx` export of orders and items for a date range
- [ ] SQL views or functions for aggregates (keep math in the database)

**Done when:** you export a week of seed orders and open it in Excel or LibreOffice.

## Phase 4 — AI menu assistant (RAG)

**Goal:** a public chat that answers questions about the menu, grounded in real data.

- [ ] Enable pgvector, embed products + FAQ with Gemini, re-embed when the menu changes
- [ ] Route handler: retrieve top matches → prompt Gemini → stream the answer
- [ ] API key only on the server (env vars, never `NEXT_PUBLIC_`)
- [ ] Rate limiting per IP, max input length, answers limited to menu topics
- [ ] Chat widget in the UI

**Learn first:** embeddings, similarity search, what RAG solves, why keys leak.

**Done when:** "¿qué me recomiendas sin lácteos?" returns real menu items only.

## Phase 5 — Docker

- [ ] Multi-stage `Dockerfile` (Next.js standalone output), non-root user
- [ ] `.dockerignore`, `docker-compose.yml` for local runs
- [ ] Env vars injected at runtime, none baked into the image

**Done when:** `docker compose up` serves the app on `localhost:3000`.

## Phase 6 — CI/CD and cloud

- [ ] GitHub Actions: lint, typecheck, unit tests, Playwright E2E on each PR
- [ ] Build and push the image to Artifact Registry, deploy to Cloud Run on merge to `main`
- [ ] Secrets in GitHub Actions + Cloud Run (never in the repo)
- [ ] Hosted Supabase project for production, migrations applied from CI

**Done when:** merging a PR updates the live URL without touching your machine.

## Phase 7 — Security review

- [ ] Trivy: scan the image and dependencies in CI
- [ ] OWASP ZAP baseline scan against a staging URL
- [ ] Prompt injection tests on the assistant (try to leak the system prompt, change prices, read orders)
- [ ] Review RLS again with fresh eyes; check security headers
- [ ] Write `SECURITY.md` with findings and fixes

**Done when:** each finding is fixed or documented with a reason.

---

## Open questions (resolve when they come up)

- Exact delivery fee and coverage area
- Opening hours of the fictional store
- Final product list and prices for the seed
- Cloud Run region and Supabase plan limits

## Next step

Start **Phase 0**. Before writing code, read the Next.js App Router intro (routing, layouts, Server vs Client Components).
