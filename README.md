# Starter

A production-minded [Turborepo](https://turbo.build) + [Next.js](https://nextjs.org) starter:
a pnpm monorepo with a token-driven Tailwind v4 design system, strict quality gates, and a
component generator that keeps the codebase uniform as it grows.

## Quick start

```bash
# straight from GitHub, no install
npx github:effekt/starter my-app

# or, if published to npm
pnpm dlx @effekt/create-starter my-app
```

Then:

```bash
cd my-app
pnpm install
pnpm dev          # http://localhost:3000
```

## Options

Run it bare and answer the prompts, or pass flags to skip them (`--yes` accepts every default).

**Agent config** — `--agent=<claude|codex|cursor|copilot|all|none>` (default `claude`). `AGENTS.md`
is the shared source; the flag selects the wrappers: `CLAUDE.md` + `.claude/` hook, `.cursor/rules`,
or `.github/copilot-instructions.md`.

**Tooling** — on by default; opt out per flag:

| Flag | Removes |
|------|---------|
| `--no-tests` | Vitest + Testing Library |
| `--no-lefthook` | local git hooks |
| `--no-commitlint` | conventional-commit enforcement |
| `--no-jscpd` | duplication detection |
| `--no-ci` | the GitHub Actions workflow |
| `--no-determinism` | the `gen` + `CATALOG.md` system |

```bash
npx github:effekt/starter my-app --agent=codex --no-jscpd --no-commitlint
```

## What's inside

```
apps/
  web/                  # Next.js 16 app — App Router, React 19, error/loading/not-found boundaries
packages/
  ui/                   # @repo/ui — Tailwind v4 design tokens (Style Dictionary) + cn util
  typescript-config/    # @repo/typescript-config — shared tsconfig bases
```

- **Turborepo** task graph with caching and `--filter` — `pnpm build` orders the token build
  before the app build, and re-runs only what changed.
- **Tailwind v4 design tokens** — edit `packages/ui/tokens/*.tokens.json`; the build compiles
  them to a `@theme` block plus a typed `tokens.ts` mirror, so every `bg-primary-500` /
  `text-h1` / `shadow-card` utility follows from one source.
- **A component generator** — `pnpm gen Card` writes a born-compliant folder (component +
  types + test, optional hook/store/constants/stories), formats it, updates the barrel, and
  refreshes the reuse-index.
- **Quality gates** — Biome (strict in the design system), Vitest, a `CATALOG.md` reuse-index
  with a staleness check, and jscpd duplication detection. A GitHub Actions workflow runs them
  all on every PR.
- **Agent-ready** — `AGENTS.md` (+ `CLAUDE.md`) and a comment-quality hook in `.claude/`.
- **Whitelabel** — a neutral default theme and Inter via `next/font`; swap the tokens and
  typeface for your brand.

## Commands

Every scaffolded project ships these:

| Command | What it does |
|---------|--------------|
| `pnpm dev` | Run the app (Turbopack) |
| `pnpm build` | Build tokens, then the app (Turborepo-ordered, cached) |
| `pnpm typecheck` | `tsc --noEmit` across packages |
| `pnpm test` | Vitest across packages |
| `pnpm check` / `pnpm fix` | Biome lint + format |
| `pnpm gen Name` | Scaffold a design-system component |
| `pnpm catalog:check` | Fail if a `CATALOG.md` reuse-index is stale |
| `pnpm dupes` | Copy-paste detection (jscpd) |

## How the scaffolder works

This repository is the scaffolder. `bin/create.mjs` copies `template/` into your target
directory, renames `gitignore` → `.gitignore`, and substitutes the project name. It has zero
runtime dependencies.

## License

MIT
