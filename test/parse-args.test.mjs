import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseArgs } from '../src/parse-args.mjs'

test('reads the project name positionally', () => {
  assert.deepEqual(parseArgs(['my-app']), { name: 'my-app', flags: {} })
})

test('parses --agent in both spaced and equals forms', () => {
  assert.equal(parseArgs(['x', '--agent', 'codex']).flags.agent, 'codex')
  assert.equal(parseArgs(['x', '--agent=cursor']).flags.agent, 'cursor')
})

test('--no-<feature> sets the feature false', () => {
  const { flags } = parseArgs(['x', '--no-tests', '--no-ci'])
  assert.equal(flags.tests, false)
  assert.equal(flags.ci, false)
})

test('--yes / -y set the yes flag regardless of position', () => {
  assert.equal(parseArgs(['--yes', 'x']).flags.yes, true)
  assert.equal(parseArgs(['x', '-y']).flags.yes, true)
})
