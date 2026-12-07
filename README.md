# Dulce Antojo

Practice web app for a fictional dessert shop, built with Next.js (App Router), TypeScript,
Tailwind CSS v4, and shadcn/ui.

Roadmap and project decisions: [`docs/ROADMAP.md`](docs/ROADMAP.md).
Implementation documents: [`docs/implement/`](docs/implement/).

## Requirements

- Node.js 24 (see `.nvmrc`)
- pnpm 12 (the only allowed package manager)

## Getting started

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3000.

## Scripts

| Script           | What it does                            |
| ---------------- | --------------------------------------- |
| `pnpm dev`       | Start the development server            |
| `pnpm build`     | Build for production                    |
| `pnpm start`     | Serve the production build              |
| `pnpm lint`      | Run ESLint (includes import boundaries) |
| `pnpm format`    | Format all files with Prettier          |
| `pnpm typecheck` | Generate route types and run `tsc`      |

## Structure

Feature-based: routes in `src/app/`, business code in `src/features/<name>/`, shared code in
`src/shared/`. Full rules in [`CLAUDE.md`](CLAUDE.md).
