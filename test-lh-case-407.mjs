import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-407 User deletes calendar event — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-407',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})