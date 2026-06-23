# AGENTS.md

Guidance for working in this repo. Loaded automatically by coding agents.

## What this is

A Turborepo + pnpm monorepo: a Next.js (App Router) app and a Tailwind v4 design system.

```
apps/
  web/
    app/                # routes only — pages compose sections, no inline fetch/logic
    components/server/  # server components (default)
    components/client/  # client islands ('use client')
    hooks/              # reusable React hooks
    lib/                # framework-agnostic helpers (pure functions)
    stores/             # client state (useSyncExternalStore)
packages/
  ui/                 # @repo/ui — design tokens (Style Dictionary → @theme), cn, components
  typescript-config/  # @repo/typescript-config — shared TS configs
```

Kind-first surfaces, one responsibility each. Prefer server components; reach for a
client island only when you need interactivity or state. Shared presentational UI lives
in `@repo/ui`; app-specific composition in `apps/web`. `pnpm gen` writes to the right
surface — check the relevant `CATALOG.md` before adding a unit, to reuse rather than duplicate.

## Commands

```bash
pnpm install        # installs deps; ui `prepare` builds the design tokens
pnpm dev            # run the web app (Turbopack) on http://localhost:3000
pnpm build          # build tokens, then build the web app
pnpm typecheck      # tsc --noEmit across all packages
pnpm test           # Vitest across all packages
pnpm check          # Biome lint + format check
pnpm fix            # Biome safe auto-fix
pnpm gen Name       # scaffold a born-compliant design-system component
pnpm catalog:check  # fail if any CATALOG.md is stale
pnpm dupes          # copy-paste detection (jscpd)
```

Node 22+ and pnpm are required (`packageManager` pins the pnpm version).

## Design tokens

Tokens are the source of truth for styling. Do **not** hardcode hex colors,
spacing, or font sizes in components — use the token-backed utilities.

- Edit tokens in `packages/ui/tokens/*.tokens.json` (DTCG format).
- Run `pnpm --filter @repo/ui build` to regenerate `dist/tokens.css`
  (a Tailwind v4 `@theme` block) and `dist/tokens.ts` (a typed mirror).
- Utilities then update everywhere: `bg-primary-500`, `text-h1`, `shadow-card`,
  `rounded-lg`, `transition-button`, etc.

## Adding components

Scaffold with the generator — it writes a born-compliant folder (component +
types + test, plus optional `--hook` / `--store` / `--constants` / `--stories`),
runs `biome --write`, updates the barrel, and regenerates the catalog:

```bash
pnpm gen Card                 # design-system component (packages/ui)
pnpm gen Banner --client      # add 'use client'
pnpm --filter web gen Hero    # an app component (apps/web)
```

Components are token-driven (Tailwind utilities); build interactive ones on
[React Aria](https://react-spectrum.adobe.com/react-aria/) and use `cn` to merge
class names. Before adding a unit, scan `packages/ui` and the relevant
`CATALOG.md` — reuse rather than duplicate.

## Determinism gates

These keep the codebase uniform and machine-navigable. CI runs all of them.

- **Strict Biome in `packages/ui`** — one unit per file (filename === export),
  no barrels, no `any` / `as unknown as`, no JSX string literals, no magic
  numbers, no raw hex (use tokens), ≤200 lines/file, ≤50 lines/function,
  sorted Tailwind classes, predicate boolean names (`isOpen`, not `open`).
  `apps/web` runs a lighter subset (route files default-export and carry copy).
- **`CATALOG.md`** — a generated reuse-index of every unit. `pnpm gen` keeps it
  current; `pnpm catalog:check` fails CI if it drifts.
- **`pnpm dupes`** — jscpd copy-paste detection.

## Conventions

- **Formatting:** Biome. Single quotes, no semicolons, 2-space indent, 100-col.
  Run `pnpm fix` before committing.
- **Tests:** Vitest + Testing Library, co-located as `*.test.ts(x)`.
- **TypeScript:** strict. Avoid `any` and unchecked casts.
- **Imports:** `@/*` resolves to each package/app root.

## Documentation & comments

Comment the non-obvious WHY, not the what. Describe what exists now and how to use it.
Do not write:

- negative inventory — absent or intentionally-omitted technologies, template/repo
  origin, migration history, or speculative future integrations
- comments that restate what the code already says
- verbose prose where a short clause suffices

A `PostToolUse` hook (`.claude/settings.json`) reviews added comments on every edit.
