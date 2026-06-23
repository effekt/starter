import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stripDocSections } from '../src/strip-doc-sections.mjs'

const DOC = `keep me
<!--if:determinism-->
gen line
<!--/if:determinism-->
<!--if:tests-->
test line
<!--/if:tests-->
tail`

test('keeps the body and drops the markers when the flag is on', () => {
  const out = stripDocSections(DOC, { determinism: true, tests: true })
  assert.match(out, /gen line/)
  assert.match(out, /test line/)
  assert.doesNotMatch(out, /<!--if/)
})

test('removes the whole block when the flag is off', () => {
  const out = stripDocSections(DOC, { determinism: false, tests: true })
  assert.doesNotMatch(out, /gen line/)
  assert.match(out, /test line/)
  assert.doesNotMatch(out, /<!--/)
})

test('collapses the blank lines left by removed blocks', () => {
  const out = stripDocSections(DOC, { determinism: false, tests: false })
  assert.doesNotMatch(out, /\n{3,}/)
})
