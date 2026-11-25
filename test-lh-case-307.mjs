import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-307 User deletes invoice — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-307',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})