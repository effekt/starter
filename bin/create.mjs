#!/usr/bin/env node
import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { argv, cwd, exit, stdin, stdout } from 'node:process'
import { createInterface } from 'node:readline/promises'
import { resolve } from 'node:path'
import { TOOLING } from '../src/constants.mjs'
import { parseArgs } from '../src/parse-args.mjs'
import { resolveOptions } from '../src/resolve-options.mjs'
import { scaffold } from '../src/scaffold.mjs'
import { toSlug } from '../src/slug.mjs'

async function main() {
  const { name: rawName, flags } = parseArgs(argv.slice(2))
  const interactive = !flags.yes && stdin.isTTY

  let raw = rawName
  if (!raw && interactive) {
    const rl = createInterface({ input: stdin, output: stdout })
    raw = await rl.question('Project name: ')
    rl.close()
  }

  const slug = toSlug(raw ?? '')
  if (!slug) {
    console.error('✖ A project name is required.')
    exit(1)
  }

  const dest = resolve(cwd(), slug)
  if (existsSync(dest)) {
    console.error(`✖ Directory "${slug}" already exists.`)
    exit(1)
  }

  const opts = await resolveOptions(flags, interactive)

  console.log(`\nCreating ${slug} in ${dest}\n`)
  await scaffold(dest, { ...opts, name: slug })

  try {
    execSync('git init -q', { cwd: dest, stdio: 'ignore' })
  } catch {
    // git unavailable — the project still works; hooks install on the first commit.
  }

  const on = TOOLING.filter((t) => opts[t.key]).map((t) => t.key)
  console.log('✔ Done.\n')
  console.log(`  agent:   ${opts.agent}`)
  console.log(`  tooling: ${on.length ? on.join(', ') : 'none'}\n`)
  console.log('Next steps:\n')
  console.log(`  cd ${slug}`)
  console.log('  pnpm install')
  console.log('  pnpm dev\n')
}

main().catch((err) => {
  console.error(`✖ ${err.message}`)
  exit(1)
})
