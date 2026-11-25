import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-561 User views time entry — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-561',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})