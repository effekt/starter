import { readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ciConfig } from './ci-config.mjs'
import { lefthookConfig } from './lefthook-config.mjs'
import { prunePackage } from './prune-package.mjs'
import { turboConfig } from './turbo-config.mjs'

const TEST_DEPS = [
  '@testing-library/dom', '@testing-library/jest-dom', '@testing-library/react',
  '@testing-library/user-event', '@vitejs/plugin-react', '@vitest/coverage-v8', 'happy-dom', 'vitest',
]

/** Apply the tooling opt-outs: remove files, prune manifests, regenerate config. */
export async function applyTooling(dest, o) {
  const del = (...rels) => Promise.all(rels.map((r) => rm(join(dest, r), { recursive: true, force: true })))

  if (!o.tests) {
    await del(
      'apps/web/vitest.config.ts', 'apps/web/vitest.setup.ts', 'apps/web/app/page.test.tsx',
      'apps/web/tsconfig.test.json', 'packages/ui/vitest.config.ts', 'packages/ui/vitest.setup.ts',
      'packages/ui/src/lib/cn.test.ts'
    )
    for (const pkg of ['apps/web/package.json', 'packages/ui/package.json']) {
      await prunePackage(join(dest, pkg), { deps: TEST_DEPS, scripts: ['test', 'test:watch'] })
    }
  }

  if (!o.determinism) {
    await del('scripts/scaffold', 'packages/ui/CATALOG.md')
    for (const pkg of ['packages/ui/package.json', 'apps/web/package.json']) {
      await prunePackage(join(dest, pkg), { scripts: ['gen', 'catalog', 'catalog:check'] })
    }
  }

  if (!o.commitlint) {
    await del('commitlint.config.mjs')
    await prunePackage(join(dest, 'package.json'), {
      deps: ['@commitlint/cli', '@commitlint/config-conventional'],
    })
  }

  if (!o.jscpd) {
    await del('.jscpd.json')
    await prunePackage(join(dest, 'package.json'), { deps: ['jscpd'], scripts: ['dupes'] })
  }

  if (o.lefthook) {
    await writeFile(join(dest, 'lefthook.yml'), lefthookConfig(o))
  } else {
    await del('lefthook.yml')
    await prunePackage(join(dest, 'package.json'), { deps: ['lefthook'], scripts: ['prepare'] })
    const wsPath = join(dest, 'pnpm-workspace.yaml')
    await writeFile(wsPath, (await readFile(wsPath, 'utf8')).replace(/\n\s*- lefthook/, ''))
  }

  if (o.ci) {
    await writeFile(join(dest, '.github/workflows/ci.yml'), ciConfig(o))
  } else {
    await del('.github/workflows/ci.yml')
  }

  const rootScripts = [...(o.tests ? [] : ['test']), ...(o.determinism ? [] : ['gen', 'catalog:check'])]
  if (rootScripts.length) await prunePackage(join(dest, 'package.json'), { scripts: rootScripts })

  await writeFile(join(dest, 'turbo.json'), turboConfig(o))
}
