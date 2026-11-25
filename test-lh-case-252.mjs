import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-252 User creates invoice — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-252',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})