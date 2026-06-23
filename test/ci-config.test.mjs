import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ciConfig } from '../src/ci-config.mjs'

const ALL = { tests: true, lefthook: true, commitlint: true, jscpd: true, ci: true, determinism: true }

test('all-on includes catalog, test, and duplication steps', () => {
  const yml = ciConfig(ALL)
  assert.match(yml, /Catalogs up to date/)
  assert.match(yml, /name: Test/)
  assert.match(yml, /name: Duplication/)
})

test('jscpd off drops the duplication step', () => {
  assert.doesNotMatch(ciConfig({ ...ALL, jscpd: false }), /Duplication/)
})

test('tests off drops the test step', () => {
  assert.doesNotMatch(ciConfig({ ...ALL, tests: false }), /name: Test/)
})

test('always keeps install, lint, typecheck, and build', () => {
  const yml = ciConfig({ tests: false, jscpd: false, determinism: false })
  for (const step of [/pnpm install/, /pnpm check/, /pnpm typecheck/, /pnpm build/]) {
    assert.match(yml, step)
  }
})
