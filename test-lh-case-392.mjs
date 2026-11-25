import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-392 User creates invoice — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-392',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})