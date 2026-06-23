import { readdir } from 'node:fs/promises'
import { join } from 'node:path'

/** Recursively list every file path under a directory. */
export async function walk(dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(full)))
    else out.push(full)
  }
  return out
}
