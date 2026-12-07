# 01_project-setup

**Status:** done
**Roadmap phase:** Phase 0 — Setup
**Date:** 2026-12-05

## 1. Problem

There is no application yet. The project folder only has planning docs (`docs/`) and `CLAUDE.md`.
Nothing can be built, run, tested, or versioned.

## 2. Root cause

N/A. This is the first task of the project.

## 3. Solution

Bootstrap a Next.js App Router project with TypeScript, Tailwind CSS v4, and ESLint, add shadcn/ui
and Prettier, organize it with the feature-based structure from the roadmap, and push it to a new
GitHub repository.

**Commands (verified against current docs on 2026-12-05):**

```bash
# 1. Scaffold in a temporary folder (create-next-app refuses a non-empty folder with docs/ and CLAUDE.md)
cd ~/Documents/Proyects
npx create-next-app@latest dulce-antojo-tmp --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git

# 2. Move the generated files into the real project folder, then delete the temporary folder
#    (merge AGENTS.md / CLAUDE.md by hand if create-next-app generated them; see Decisions)

# 3. Add shadcn/ui
cd dulce-antojo
npx shadcn@latest init

# 4. Add Prettier with the Tailwind plugin
npm install -D prettier prettier-plugin-tailwindcss
```

**Decisions taken in this task:**

| Topic              | Decision                                                                    | Why                                                                                                            |
| ------------------ | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Package manager    | ~~npm~~ → **pnpm only** (changed 2026-12-06)                                | npm 11 read the user `min-release-age=1440` as days; pnpm has a 1-day release age and strict builds by default |
| `src/` directory   | Yes                                                                         | Separates app code from config files; fits the `features/` structure                                           |
| Linter             | ESLint (explicit `--eslint`)                                                | It is no longer the default; it is the most common in job offers                                               |
| React Compiler     | Off                                                                         | Learn manual memoization concepts first; enable later if needed                                                |
| Cache Components   | Keep the default (on)                                                       | It is the default for new App Router projects; we study it in Phase 1                                          |
| `AGENTS.md`        | Keep it if generated, and point `CLAUDE.md` to it                           | It gives agents up-to-date Next.js rules; our project rules stay in `CLAUDE.md`                                |
| Node version       | Pin in `.nvmrc` (`24`)                                                      | Same version locally, in Docker, and in CI                                                                     |
| Folder structure   | Feature-based, adapted from the `react-feature-structure` skill (see below) | Same rules as the user's React standard, adjusted where Next.js differs                                        |
| shadcn location    | `src/shared/ui/atoms`                                                       | Atomic design lives only in `shared/ui`; shadcn primitives are atoms                                           |
| Feature public API | `index.ts` (client-safe) + `server.ts` (server-only)                        | A single barrel could pull server code and secrets into the browser bundle                                     |

**Structure adapted from `react-feature-structure` (React + Vite → Next.js):**

| Skill rule                                                                                  | In this project                                                                                                                                  |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/app/` is wiring only + `app/router/` with React Router                                 | `src/app/` is the Next.js file router. Each `page.tsx` stays thin and only renders a page from `features/<name>/pages/`                          |
| `app/providers/AppProviders.tsx`                                                            | `src/app/_providers/AppProviders.tsx` (the `_` prefix keeps it out of routing)                                                                   |
| `main.tsx` / `App.tsx`                                                                      | Replaced by `src/app/layout.tsx`                                                                                                                 |
| Feature imported only via `index.ts`                                                        | `index.ts` for client-safe exports, `server.ts` (starts with `import "server-only"`) for services and server actions. ESLint blocks deep imports |
| TanStack Query for server state                                                             | Decided in Phase 2: most data is fetched in Server Components / server actions; TanStack Query only for client-side cases                        |
| Zustand store per feature, container-presentational, Vitest co-located, kebab-case features | Same as the skill                                                                                                                                |

```
src/
├── app/                      # Next.js routes (thin) + layout
│   ├── _providers/
│   │   └── AppProviders.tsx
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── features/
│   └── <feature-name>/       # kebab-case; omit empty subfolders
│       ├── components/       # containers + presentational
│       ├── hooks/
│       ├── services/         # server-side data access
│       ├── actions/          # server actions
│       ├── store/            # Zustand (optional)
│       ├── pages/            # route-level components
│       ├── types/
│       ├── utils/
│       ├── index.ts          # client-safe public API
│       └── server.ts         # server-only public API
└── shared/                   # never imports from features/
    ├── ui/
    │   ├── atoms/            # shadcn primitives
    │   ├── molecules/
    │   └── organisms/
    ├── hooks/
    ├── lib/                  # cn helper, clients
    └── types/
```

**Discarded:** running create-next-app directly in the project folder, because the existing `docs/` and
`CLAUDE.md` make it fail; Biome instead of ESLint, because ESLint is the standard Next.js setup.

## 4. Changes

All files are new, so there are no line ranges yet.

| File                                                                                                           | Lines (from–to) | Anchor           | Action | Description                                                                                                                                                                            |
| -------------------------------------------------------------------------------------------------------------- | --------------- | ---------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`, `package-lock.json`                                                                            | —               | —                | add    | Generated by create-next-app; add `format` and `typecheck` scripts                                                                                                                     |
| `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`                                                        | —               | —                | add    | Generated config; confirm `"strict": true`                                                                                                                                             |
| `eslint.config.mjs`                                                                                            | —               | —                | add    | Generated config + `no-restricted-imports` rule: block `@/features/*/*` (only `@/features/<name>` or `@/features/<name>/server`) and block `@/features/*` imports from `src/shared/**` |
| `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`                                                | —               | —                | add    | Generated app shell; `page.tsx` replaced by a placeholder "Dulce Antojo — próximamente"; `layout.tsx` wraps children in `AppProviders`                                                 |
| `src/app/_providers/AppProviders.tsx`                                                                          | —               | —                | add    | Empty provider wrapper (filled in later phases)                                                                                                                                        |
| `components.json`                                                                                              | —               | —                | add    | Generated by shadcn init; aliases: `ui` → `@/shared/ui/atoms`, `utils` → `@/shared/lib/utils`, `lib` → `@/shared/lib`, `hooks` → `@/shared/hooks`                                      |
| `src/shared/lib/utils.ts`                                                                                      | —               | —                | add    | `cn` helper generated by shadcn                                                                                                                                                        |
| `src/features/.gitkeep`                                                                                        | —               | —                | add    | Features are created in Phase 1                                                                                                                                                        |
| `src/shared/ui/{atoms,molecules,organisms}/.gitkeep`, `src/shared/hooks/.gitkeep`, `src/shared/types/.gitkeep` | —               | —                | add    | Empty shared folders                                                                                                                                                                   |
| `npm install server-only`                                                                                      | —               | —                | add    | Dependency that makes `server.ts` fail at build time if imported from a client component                                                                                               |
| `.prettierrc`, `.prettierignore`                                                                               | —               | —                | add    | Prettier + Tailwind class sorting                                                                                                                                                      |
| `.editorconfig`                                                                                                | —               | —                | add    | 2 spaces, LF, UTF-8                                                                                                                                                                    |
| `.nvmrc`                                                                                                       | —               | —                | add    | `24`                                                                                                                                                                                   |
| `.gitignore`                                                                                                   | —               | —                | modify | Generated one; confirm `.env*` is ignored                                                                                                                                              |
| `.env.example`                                                                                                 | —               | —                | add    | Empty for now; documents that real `.env` files are never committed                                                                                                                    |
| `README.md`                                                                                                    | —               | —                | modify | Replace the generated one: what the project is, how to run it, link to `docs/ROADMAP.md`                                                                                               |
| `CLAUDE.md`                                                                                                    | end of file     | `## Conventions` | modify | Add reference to `AGENTS.md` and the npm scripts (structure rules already added on 2026-12-05)                                                                                         |

### Added

- Dependencies: `next`, `react`, `react-dom`, `tailwindcss`, `server-only`, shadcn/ui base dependencies.
- Dev dependencies: `typescript`, `eslint`, `eslint-config-next`, `prettier`, `prettier-plugin-tailwindcss`.
- npm scripts: `dev`, `build`, `start`, `lint`, `format`, `typecheck`.
- Git repository on GitHub (`dulce-antojo`), branch `main`.

### Removed

- The temporary `dulce-antojo-tmp` folder after moving its files.
- Default demo content in `src/app/page.tsx` and the default SVGs in `public/`.

## 5. Expected result

- `npm run dev` serves a placeholder page at `http://localhost:3000` with the text
  "Dulce Antojo — próximamente".
- The folder structure matches the tree in section 3 (`src/app/_providers`, `src/features`, `src/shared/{ui/{atoms,molecules,organisms},hooks,lib,types}`).
- `npx shadcn@latest add button` would place the component in `src/shared/ui/atoms/button.tsx`.
- The code is on GitHub with one commit: `chore: bootstrap next.js app`.

## 6. Validation

- [x] `npm run dev` → the placeholder page loads in the browser with no console errors
- [x] `npm run build` finishes without errors
- [x] `npm run lint` and `npm run typecheck` pass
- [x] `tsconfig.json` has `"strict": true`
- [x] Add a temporary `src/features/demo/components/X.tsx` and import it from `src/app/page.tsx` via `@/features/demo/components/X` → `npm run lint` fails; remove it afterwards
- [x] `npx shadcn@latest add button` creates `src/shared/ui/atoms/button.tsx` (keep it; it is used in Phase 1)
- [x] `npm run format` runs and changes nothing on a second run
- [x] `git status` is clean after the commit and `.env*` files are ignored
- [ ] The repository is visible on GitHub with the `main` branch
- [x] No automated tests yet: Vitest is set up in Phase 1 (`02_...`)

## Concepts to study before approving

- What the App Router is and how `src/app` maps folders to routes.
- Server Components vs Client Components (`"use client"`).
- What `layout.tsx` and `page.tsx` do.

## Implementation notes (2026-12-05)

Differences from the plan, found while implementing:

- `postcss.config.mjs` is not generated: create-next-app (Next.js 16.5) wires Tailwind v4 through the
  `@tailwindcss/turbopack` loader in `next.config.ts`.
- `create-next-app` generated `AGENTS.md` only (no `CLAUDE.md`); `CLAUDE.md` now points to it.
- shadcn init used its defaults (`base-nova` style, Base UI primitives). It installs `cn` (from the
  `shadcn-ui/cn` repo) instead of `clsx` + `tailwind-merge`; `src/shared/lib/utils.ts` re-exports it.
- shadcn writes fonts as `--font-sans`, so `layout.tsx` maps Geist to that variable.
- `typecheck` runs `next typegen` first, because `LayoutProps` is a generated global type.
- `.gitignore` keeps `.env*` ignored but allows `.env.example`.
- The GitHub repository already existed (`Joudas/dulcea`), so the commit goes on top of its
  `first commit` instead of being the only commit.
