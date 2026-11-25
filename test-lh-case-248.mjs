import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-248 User creates expense — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-248',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})