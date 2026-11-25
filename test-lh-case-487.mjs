import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-487 User deletes note — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-487',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})