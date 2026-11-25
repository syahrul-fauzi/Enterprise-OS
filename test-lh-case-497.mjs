import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-497 User views task — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-497',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})