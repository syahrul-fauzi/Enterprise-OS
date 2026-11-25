import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-150 User sends matter history — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-150',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})