import { readdir, rmdir } from 'node:fs/promises'

/** Remove a directory only if it exists and is empty. Silently ignores the rest. */
export async function removeEmptyDir(path) {
  try {
    if ((await readdir(path)).length === 0) await rmdir(path)
  } catch {
    // missing or non-empty — leave it.
  }
}
