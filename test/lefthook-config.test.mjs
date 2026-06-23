import assert from 'node:assert/strict'
import { test } from 'node:test'
import { lefthookConfig } from '../src/lefthook-config.mjs'

const ALL = { tests: true, lefthook: true, commitlint: true, jscpd: true, ci: true, determinism: true }

test('all-on includes catalog, commit-msg, and pre-push test', () => {
  const yml = lefthookConfig(ALL)
  assert.match(yml, /run: pnpm catalog:check/)
  assert.match(yml, /commit-msg:/)
  assert.match(yml, /run: pnpm test/)
})

test('determinism off drops the pre-commit catalog command', () => {
  assert.doesNotMatch(lefthookConfig({ ...ALL, determinism: false }), /catalog:check/)
})

test('commitlint off drops the commit-msg hook', () => {
  assert.doesNotMatch(lefthookConfig({ ...ALL, commitlint: false }), /commit-msg:/)
})

test('tests off drops the pre-push test command', () => {
  assert.doesNotMatch(lefthookConfig({ ...ALL, tests: false }), /run: pnpm test/)
})
