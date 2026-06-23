import assert from 'node:assert/strict'
import { test } from 'node:test'
import { toSlug } from '../src/slug.mjs'

test('lowercases and hyphenates spaces', () => {
  assert.equal(toSlug('My App'), 'my-app')
})

test('strips unsafe characters and collapses runs', () => {
  assert.equal(toSlug('  Foo@@Bar!!  '), 'foo-bar')
})

test('trims leading and trailing hyphens', () => {
  assert.equal(toSlug('--Hello--'), 'hello')
})
