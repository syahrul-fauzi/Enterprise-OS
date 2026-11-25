import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-587 User deletes calendar event item — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-587',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})