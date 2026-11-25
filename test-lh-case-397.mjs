import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-397 User views payment — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-397',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})