import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { stripDocSections } from './strip-doc-sections.mjs'

/** Resolve the feature markers in AGENTS.md and README.md for the chosen options. */
export async function applyDocs(dest, o) {
  const flags = {
    tests: o.tests,
    determinism: o.determinism,
    jscpd: o.jscpd,
    commitlint: o.commitlint,
    lefthook: o.lefthook,
    ci: o.ci,
    claudeHook: o.agent === 'claude' || o.agent === 'all',
  }
  for (const rel of ['AGENTS.md', 'README.md']) {
    const path = join(dest, rel)
    if (!existsSync(path)) continue
    await writeFile(path, stripDocSections(await readFile(path, 'utf8'), flags))
  }
}
