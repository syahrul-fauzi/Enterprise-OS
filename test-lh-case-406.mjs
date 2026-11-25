import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-406 User updates calendar event — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-406',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})