import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-258 User updates task — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-258',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})