import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dropKeys } from '../src/drop-keys.mjs'

test('removes the listed keys in place', () => {
  const obj = { a: 1, b: 2, c: 3 }
  dropKeys(obj, ['a', 'c'])
  assert.deepEqual(obj, { b: 2 })
})

test('is a no-op on an absent object', () => {
  assert.doesNotThrow(() => dropKeys(undefined, ['a']))
})
