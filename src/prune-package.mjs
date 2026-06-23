import { dropKeys } from './drop-keys.mjs'
import { editJson } from './edit-json.mjs'

/** Remove scripts and dependencies (dev or prod) from a package.json. */
export async function prunePackage(path, { deps = [], scripts = [] }) {
  await editJson(path, (pkg) => {
    dropKeys(pkg.scripts, scripts)
    dropKeys(pkg.dependencies, deps)
    dropKeys(pkg.devDependencies, deps)
  })
}
