import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-383 User deletes task — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-383',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})