# Dulce Antojo

Practice web app for a fictional dessert shop, built with Next.js (App Router), TypeScript,
Tailwind CSS v4, and shadcn/ui.

Roadmap and project decisions: [`docs/ROADMAP.md`](docs/ROADMAP.md).
Implementation documents: [`docs/implement/`](docs/implement/).

## Requirements

- Node.js 24 (see `.nvmrc`)
- npm

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Scripts

| Script              | What it does                            |
| ------------------- | --------------------------------------- |
| `npm run dev`       | Start the development server            |
| `npm run build`     | Build for production                    |
| `npm run start`     | Serve the production build              |
| `npm run lint`      | Run ESLint (includes import boundaries) |
| `npm run format`    | Format all files with Prettier          |
| `npm run typecheck` | Generate route types and run `tsc`      |

## Structure

Feature-based: routes in `src/app/`, business code in `src/features/<name>/`, shared code in
`src/shared/`. Full rules in [`CLAUDE.md`](CLAUDE.md).
