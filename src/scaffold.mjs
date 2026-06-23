import { cp, readFile, rename, writeFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import { applyAgent } from './apply-agent.mjs'
import { applyDocs } from './apply-docs.mjs'
import { applyTooling } from './apply-tooling.mjs'
import { PLACEHOLDER, TEMPLATE_DIR, TEXT_EXT } from './constants.mjs'
import { removeEmptyDir } from './remove-empty-dir.mjs'
import { walk } from './walk.mjs'

/**
 * Materialize the template into `dest` per `opts`: copy, apply the agent +
 * tooling selections, then substitute the project name. Does no prompting,
 * git, or logging — callers own those.
 */
export async function scaffold(dest, opts) {
  await cp(TEMPLATE_DIR, dest, { recursive: true, verbatimSymlinks: true })

  for (const file of await walk(dest)) {
    if (basename(file) === 'gitignore') await rename(file, join(dirname(file), '.gitignore'))
  }

  await applyAgent(dest, opts.agent)
  await applyTooling(dest, opts)
  await removeEmptyDir(join(dest, '.github/workflows'))
  await removeEmptyDir(join(dest, '.github'))

  for (const file of await walk(dest)) {
    const ext = file.slice(file.lastIndexOf('.'))
    if (!TEXT_EXT.has(ext)) continue
    const contents = await readFile(file, 'utf8')
    if (contents.includes(PLACEHOLDER)) await writeFile(file, contents.replaceAll(PLACEHOLDER, opts.name))
  }

  await applyDocs(dest, opts)
}
