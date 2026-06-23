#!/usr/bin/env node
/**
 * `pnpm gen` — lean, born-compliant scaffolder for the design system + app.
 *
 * Package-scoped:
 *   pnpm --filter @repo/ui gen [Name] [flags]   # design-system component (folder)
 *   pnpm --filter web      gen [Name] [flags]   # app island / RSC
 *
 * Emits the kind-first shape and runs `biome --write` over the output so the
 * stubs pass the gates by construction. Prompts for anything not passed as a
 * flag (component name, client-vs-server, which colocated extras to include).
 *
 * Flags: --client | --server, --hook, --store, --constants, --stories,
 *        --group <G>, --dry-run, --yes (accept defaults), --help.
 */

import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'
import { writeUiCatalog, writeWebCatalogs } from './catalog.mjs'
import * as t from './templates.mjs'

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

const VALUE_FLAGS = new Set(['target', 'group'])

function parseArgs(argv) {
  const flags = {}
  const positional = []
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg.startsWith('--')) {
      const key = arg.slice(2)
      if (VALUE_FLAGS.has(key)) {
        flags[key] = argv[i + 1]
        i += 1
      } else {
        flags[key] = true
      }
    } else {
      positional.push(arg)
    }
  }
  return { flags, positional }
}

const HELP = `pnpm gen — scaffold a design-system component or an app island / RSC.

  pnpm --filter @repo/ui gen [Name] [--client] [--hook] [--store] [--constants] [--stories] [--group <G>]
  pnpm --filter web      gen [Name] [--client | --server] [--hook] [--store] [--constants]

  --dry-run   print the files that would be created, write nothing
  --yes       accept defaults (no prompts)
`

const camel = (name) => name.charAt(0).toLowerCase() + name.slice(1)
const screaming = (name) => `${name.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase()}_DEFAULTS`
const isPascalCase = (name) => /^[A-Z][A-Za-z0-9]*$/.test(name)

async function prompt(rl, question, fallback) {
  if (!rl) {
    return fallback
  }
  const answer = (await rl.question(question)).trim()
  return answer === '' ? fallback : answer
}

async function confirm(rl, question, fallback) {
  const answer = await prompt(rl, question, fallback ? 'y' : 'n')
  return answer.toLowerCase().startsWith('y')
}

function planUi(name, opts) {
  const dir = join(REPO_ROOT, 'packages/ui/src/components', name)
  const files = [
    { path: join(dir, `${name}.tsx`), body: t.uiComponent(name, opts) },
    { path: join(dir, `${name}.types.ts`), body: t.uiTypes(name) },
    { path: join(dir, `${name}.test.tsx`), body: t.uiTest(name) },
  ]
  if (opts.stories) {
    files.push({ path: join(dir, `${name}.stories.tsx`), body: t.uiStories(name, opts) })
  }
  if (opts.constants) {
    files.push({
      path: join(dir, `${name}.constants.ts`),
      body: t.componentConstants(name, screaming(name)),
    })
  }
  if (opts.hook) {
    files.push({ path: join(dir, `use${name}.ts`), body: t.componentHook(name) })
  }
  if (opts.store) {
    files.push({ path: join(dir, `${camel(name)}Store.ts`), body: t.componentStore(name) })
  }
  return { files, barrel: join(REPO_ROOT, 'packages/ui/src/index.ts'), name }
}

function planWeb(name, opts) {
  const kindDir = opts.isClient ? 'client' : 'server'
  const componentDir = join(REPO_ROOT, 'apps/web/components', kindDir)
  const files = [
    { path: join(componentDir, `${name}.tsx`), body: t.webComponent(name, opts) },
    { path: join(componentDir, '__tests__', `${name}.test.tsx`), body: t.webTest(name) },
  ]
  if (opts.constants) {
    files.push({
      path: join(componentDir, `${name}.constants.ts`),
      body: t.componentConstants(name, screaming(name)),
    })
  }
  if (opts.hook) {
    files.push({
      path: join(REPO_ROOT, 'apps/web/hooks', `use${name}.ts`),
      body: t.componentHook(name),
    })
  }
  if (opts.store) {
    files.push({
      path: join(REPO_ROOT, 'apps/web/stores', `${camel(name)}.ts`),
      body: t.componentStore(name),
    })
  }
  return { files, barrel: null, name }
}

function appendBarrelExport(barrel, name) {
  const line = `export { ${name} } from './components/${name}/${name}'\n`
  const typeLine = `export type { ${name}Props } from './components/${name}/${name}.types'\n`
  const current = readFileSync(barrel, 'utf8')
  if (current.includes(`/components/${name}/${name}'`)) {
    return
  }
  writeFileSync(barrel, current + line + typeLine)
}

async function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2))
  if (flags.help) {
    process.stdout.write(HELP)
    return
  }

  const target = flags.target === 'web' ? 'web' : 'ui'
  const interactive = !flags.yes && process.stdin.isTTY
  const rl = interactive ? createInterface({ input: process.stdin, output: process.stdout }) : null

  try {
    const name = positional[0] ?? (await prompt(rl, 'Component name (PascalCase): ', ''))
    if (!isPascalCase(name)) {
      throw new Error(`Component name must be PascalCase — got "${name}".`)
    }

    let isClient
    if (flags.client) {
      isClient = true
    } else if (flags.server) {
      isClient = false
    } else if (target === 'web') {
      isClient = await confirm(
        rl,
        'Client island (interactivity/state)? [y/N] (N = server component): ',
        false
      )
    } else {
      isClient = await confirm(
        rl,
        "Interactive — needs 'use client' (React Aria / handlers)? [y/N]: ",
        false
      )
    }

    const opts = {
      isClient,
      group: flags.group ?? 'Components',
      stories: flags.stories ?? false,
      hook: flags.hook ?? (await confirm(rl, `Add a state hook (use${name})? [y/N]: `, false)),
      store: flags.store ?? (await confirm(rl, 'Add a useSyncExternalStore store? [y/N]: ', false)),
      constants: flags.constants ?? (await confirm(rl, 'Add a constants file? [y/N]: ', false)),
    }

    const plan = target === 'web' ? planWeb(name, opts) : planUi(name, opts)

    const collisions = plan.files.filter((f) => existsSync(f.path))
    if (collisions.length > 0) {
      throw new Error(
        `Refusing to overwrite:\n${collisions.map((f) => `  ${relative(REPO_ROOT, f.path)}`).join('\n')}`
      )
    }

    process.stdout.write(
      `\n${flags['dry-run'] ? 'Would create' : 'Creating'} (${target}, ${isClient ? 'client' : 'server'}):\n`
    )
    for (const file of plan.files) {
      process.stdout.write(`  ${relative(REPO_ROOT, file.path)}\n`)
    }
    if (plan.barrel) {
      process.stdout.write(`  ${relative(REPO_ROOT, plan.barrel)} (export added)\n`)
    }

    if (flags['dry-run']) {
      return
    }

    for (const file of plan.files) {
      mkdirSync(dirname(file.path), { recursive: true })
      writeFileSync(file.path, file.body)
    }
    if (plan.barrel) {
      appendBarrelExport(plan.barrel, name)
    }

    const written = plan.files.map((f) => f.path).concat(plan.barrel ? [plan.barrel] : [])
    try {
      execSync(`pnpm exec biome check --write ${written.map((p) => `"${p}"`).join(' ')}`, {
        cwd: REPO_ROOT,
        stdio: 'ignore',
      })
    } catch {
      process.stdout.write('\n⚠️  biome --write reported issues — run `pnpm check` and review.\n')
    }

    if (target === 'ui') {
      writeUiCatalog()
      process.stdout.write('  packages/ui/CATALOG.md (regenerated)\n')
    } else {
      for (const path of writeWebCatalogs()) {
        process.stdout.write(`  ${relative(REPO_ROOT, path)} (regenerated)\n`)
      }
    }

    process.stdout.write('\n✅ Done. Next: implement the stub and fill the test.\n')
  } finally {
    rl?.close()
  }
}

main().catch((error) => {
  process.stderr.write(`\n✖ ${error.message}\n`)
  process.exit(1)
})
