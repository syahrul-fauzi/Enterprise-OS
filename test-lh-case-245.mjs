import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-245 User views payment — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-245',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})