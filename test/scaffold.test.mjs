import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { scaffold } from '../src/scaffold.mjs'
import { walk } from '../src/walk.mjs'

const FULL = {
  name: 'demo', agent: 'claude',
  tests: true, lefthook: true, commitlint: true, jscpd: true, ci: true, determinism: true,
}

async function build(t, overrides = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'starter-test-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  await scaffold(dir, { ...FULL, ...overrides })
  return dir
}

const exists = async (dir, rel) => {
  try {
    await stat(join(dir, rel))
    return true
  } catch {
    return false
  }
}
const readJson = async (dir, rel) => JSON.parse(await readFile(join(dir, rel), 'utf8'))

test('default (all on, claude): every feature present, only claude agent files', async (t) => {
  const dir = await build(t)
  for (const rel of [
    '.claude/settings.json', 'CLAUDE.md', 'AGENTS.md', 'lefthook.yml', 'commitlint.config.mjs',
    '.jscpd.json', 'scripts/scaffold/gen.mjs', '.github/workflows/ci.yml',
    'apps/web/vitest.config.ts', 'packages/ui/CATALOG.md',
  ]) {
    assert.ok(await exists(dir, rel), `expected ${rel}`)
  }
  assert.equal(await exists(dir, '.cursor'), false)
  assert.equal(await exists(dir, '.github/copilot-instructions.md'), false)
  const turbo = await readJson(dir, 'turbo.json')
  assert.ok(turbo.tasks.test && turbo.tasks['catalog:check'])
})

test('substitutes the project name everywhere', async (t) => {
  const dir = await build(t, { name: 'acme-shop' })
  assert.equal((await readJson(dir, 'package.json')).name, 'acme-shop')
  for (const file of await walk(dir)) {
    assert.doesNotMatch(await readFile(file, 'utf8'), /__PROJECT_NAME__/, `${file} still has placeholder`)
  }
})

test('agent=codex keeps AGENTS.md, drops claude/cursor/copilot', async (t) => {
  const dir = await build(t, { agent: 'codex' })
  assert.ok(await exists(dir, 'AGENTS.md'))
  assert.equal(await exists(dir, 'CLAUDE.md'), false)
  assert.equal(await exists(dir, '.claude'), false)
  assert.equal(await exists(dir, '.cursor'), false)
})

test('agent=cursor ships the cursor rule', async (t) => {
  const dir = await build(t, { agent: 'cursor' })
  assert.ok(await exists(dir, '.cursor/rules/conventions.mdc'))
  assert.equal(await exists(dir, 'CLAUDE.md'), false)
})

test('agent=none removes all agent files', async (t) => {
  const dir = await build(t, { agent: 'none' })
  for (const rel of ['AGENTS.md', 'CLAUDE.md', '.claude', '.cursor', '.github/copilot-instructions.md']) {
    assert.equal(await exists(dir, rel), false, `${rel} should be gone`)
  }
})

test('no-tests strips vitest files, deps, scripts, and turbo task', async (t) => {
  const dir = await build(t, { tests: false })
  assert.equal(await exists(dir, 'apps/web/vitest.config.ts'), false)
  assert.equal(await exists(dir, 'packages/ui/src/lib/cn.test.ts'), false)
  const web = await readJson(dir, 'apps/web/package.json')
  assert.equal(web.devDependencies.vitest, undefined)
  assert.equal(web.scripts.test, undefined)
  assert.equal((await readJson(dir, 'turbo.json')).tasks.test, undefined)
  assert.doesNotMatch(await readFile(join(dir, 'lefthook.yml'), 'utf8'), /run: pnpm test/)
})

test('no-determinism removes the gen/catalog system', async (t) => {
  const dir = await build(t, { determinism: false })
  assert.equal(await exists(dir, 'scripts/scaffold'), false)
  assert.equal(await exists(dir, 'packages/ui/CATALOG.md'), false)
  assert.equal((await readJson(dir, 'package.json')).scripts.gen, undefined)
  assert.equal((await readJson(dir, 'turbo.json')).tasks['catalog:check'], undefined)
})

test('no-lefthook removes hooks, prepare, and the workspace allowlist entry', async (t) => {
  const dir = await build(t, { lefthook: false })
  assert.equal(await exists(dir, 'lefthook.yml'), false)
  assert.equal((await readJson(dir, 'package.json')).scripts.prepare, undefined)
  assert.doesNotMatch(await readFile(join(dir, 'pnpm-workspace.yaml'), 'utf8'), /lefthook/)
})

test('no-ci + agent=codex leaves no empty .github dir', async (t) => {
  const dir = await build(t, { ci: false, agent: 'codex' })
  assert.equal(await exists(dir, '.github/workflows/ci.yml'), false)
  assert.equal(await exists(dir, '.github'), false)
})

test('minimal (everything off, agent none) is still a valid tree', async (t) => {
  const dir = await build(t, {
    agent: 'none', tests: false, lefthook: false, commitlint: false, jscpd: false, ci: false, determinism: false,
  })
  const pkg = await readJson(dir, 'package.json')
  assert.deepEqual(Object.keys(pkg.scripts).sort(), ['build', 'check', 'dev', 'fix', 'start', 'typecheck'])
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(pkg)))
  assert.ok(await exists(dir, 'turbo.json'))
})

const readText = (dir, rel) => readFile(join(dir, rel), 'utf8')

test('default docs resolve markers and keep gen references', async (t) => {
  const agents = await readText(await build(t), 'AGENTS.md')
  assert.match(agents, /pnpm gen/)
  assert.doesNotMatch(agents, /<!--if/)
})

test('no-determinism docs drop gen/catalog references and markers', async (t) => {
  const dir = await build(t, { determinism: false })
  for (const rel of ['AGENTS.md', 'README.md']) {
    const doc = await readText(dir, rel)
    assert.doesNotMatch(doc, /pnpm gen|catalog/i, `${rel} still references gen/catalog`)
    assert.doesNotMatch(doc, /<!--/, `${rel} has a leftover marker`)
  }
})

test('no-tests docs drop the Vitest references', async (t) => {
  assert.doesNotMatch(await readText(await build(t, { tests: false }), 'AGENTS.md'), /Vitest|pnpm test/)
})

test('agent=codex docs drop the .claude hook reference', async (t) => {
  assert.doesNotMatch(await readText(await build(t, { agent: 'codex' }), 'AGENTS.md'), /\.claude\/settings\.json/)
})
