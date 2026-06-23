#!/usr/bin/env node
import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { cp, readdir, readFile, rename, writeFile } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { argv, cwd, exit, stdin, stdout } from 'node:process'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const TEMPLATE_DIR = join(HERE, '..', 'template')
const PLACEHOLDER = '__PROJECT_NAME__'

// Extensions whose contents may carry the project-name placeholder. Anything
// else (fonts, images, lockfiles) is copied byte-for-byte.
const TEXT_EXT = new Set([
  '.ts', '.tsx', '.js', '.mjs', '.cjs', '.json', '.jsonc', '.md', '.css', '.yaml', '.yml', '.html',
])

/** kebab-case, npm-package-safe slug from whatever the user typed. */
function toSlug(input) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-~]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
}

async function walk(dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(full)))
    else out.push(full)
  }
  return out
}

async function main() {
  let raw = argv[2]
  if (!raw) {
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

  console.log(`\nCreating ${slug} in ${dest}\n`)

  // 1. Copy the template verbatim. verbatimSymlinks keeps relative symlinks
  // (e.g. CLAUDE.md → AGENTS.md) as-is instead of resolving them to absolute
  // paths that would point back at the template source.
  await cp(TEMPLATE_DIR, dest, { recursive: true, verbatimSymlinks: true })

  // 2. `gitignore` → `.gitignore` (npm strips real dotfiles from published packages).
  for (const file of await walk(dest)) {
    if (basename(file) === 'gitignore') {
      await rename(file, join(dirname(file), '.gitignore'))
    }
  }

  // 3. Substitute the project-name placeholder in text files.
  for (const file of await walk(dest)) {
    const ext = file.slice(file.lastIndexOf('.'))
    if (!TEXT_EXT.has(ext)) continue
    const contents = await readFile(file, 'utf8')
    if (contents.includes(PLACEHOLDER)) {
      await writeFile(file, contents.replaceAll(PLACEHOLDER, slug))
    }
  }

  // 4. Initialize a git repository so `pnpm install` can install the git hooks.
  try {
    execSync('git init -q', { cwd: dest, stdio: 'ignore' })
  } catch {
    // git missing or unavailable — the project still works, hooks install on first commit.
  }

  console.log('✔ Done.\n')
  console.log('Next steps:\n')
  console.log(`  cd ${slug}`)
  console.log('  pnpm install')
  console.log('  pnpm dev\n')
}

main().catch((err) => {
  console.error(err)
  exit(1)
})
