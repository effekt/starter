# __PROJECT_NAME__

A [Next.js](https://nextjs.org) (App Router) + [Tailwind v4](https://tailwindcss.com) starter,
organized as a [Turborepo](https://turbo.build) + [pnpm](https://pnpm.io) monorepo with a
token-driven design system.

## Structure

```
apps/
  web/              # Next.js app (App Router, React 19)
packages/
  ui/               # @repo/ui — design tokens (Style Dictionary → CSS @theme) + cn util
  typescript-config/  # @repo/typescript-config — shared TS configs
```

## Getting started

```bash
pnpm install        # also builds the design tokens (ui `prepare`)
pnpm dev            # http://localhost:3000
```

## Scripts

| Command | What it does |
|---------|--------------|
| `pnpm dev` | Run the web app in dev (Turbopack) |
| `pnpm build` | Build tokens, then build the web app |
| `pnpm start` | Start the production server |
| `pnpm typecheck` | `tsc --noEmit` across all packages |
| `pnpm test` | Run Vitest across all packages |
| `pnpm check` / `pnpm fix` | Lint + format with Biome |
| `pnpm gen Name` | Scaffold a born-compliant design-system component |
| `pnpm catalog:check` | Fail if any `CATALOG.md` reuse-index is stale |
| `pnpm dupes` | Copy-paste detection (jscpd) |

## The design system (`packages/ui`)

Design tokens live in `packages/ui/tokens/*.tokens.json` (DTCG format). The build script
(`pnpm --filter @repo/ui build`) compiles them via [Style Dictionary](https://styledictionary.com)
into a Tailwind v4 `@theme` block at `packages/ui/dist/tokens.css`, plus a typed mirror
(`dist/tokens.ts`). Edit a token, rebuild, and every `bg-primary-500` / `text-h1` / `shadow-card`
utility in the app follows.

The app imports the styles in `apps/web/app/globals.css`:

```css
@import "tailwindcss";
@import "../../../packages/ui/src/index.css";
@source "../../../packages/ui/src";
```

## Generators & gates

`pnpm gen Name` scaffolds a born-compliant component folder (component + types + test,
plus optional `--hook` / `--store` / `--constants` / `--stories`), formats it, updates the
barrel, and regenerates `CATALOG.md` — a reuse-index of every unit that `pnpm catalog:check`
keeps honest in CI. `packages/ui` runs a strict Biome ruleset (one unit per file, no barrels,
no `any`, no magic numbers, no raw hex, sorted Tailwind classes, line caps); `apps/web` runs a
lighter subset. `pnpm dupes` adds copy-paste detection. See `AGENTS.md` for the full list.

Add components with `pnpm gen`, then re-export them from `packages/ui/src/index.ts`.

## Fonts

`apps/web/app/fonts.ts` loads [Inter](https://rsms.me/inter/) via `next/font` and exposes it as
`--font-sans`. Swap it for your brand typeface (use `next/font/local` for a licensed local font).
