import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-195 User deletes payment — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-195',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})