import assert from 'node:assert/strict'
import { test } from 'node:test'
import { turboConfig } from '../src/turbo-config.mjs'

const ALL = { tests: true, determinism: true }

test('emits valid JSON for every combination', () => {
  for (const tests of [true, false]) {
    for (const determinism of [true, false]) {
      assert.doesNotThrow(() => JSON.parse(turboConfig({ tests, determinism })))
    }
  }
})

test('keeps short arrays inline (Biome-compatible)', () => {
  assert.match(turboConfig(ALL), /"dependsOn": \["\^build"\]/)
})

test('all-on has test and catalog:check tasks', () => {
  const turbo = JSON.parse(turboConfig(ALL))
  assert.ok(turbo.tasks.test)
  assert.ok(turbo.tasks['catalog:check'])
})

test('opting out removes the matching tasks', () => {
  const turbo = JSON.parse(turboConfig({ tests: false, determinism: false }))
  assert.equal(turbo.tasks.test, undefined)
  assert.equal(turbo.tasks['catalog:check'], undefined)
  assert.ok(turbo.tasks.build)
})
