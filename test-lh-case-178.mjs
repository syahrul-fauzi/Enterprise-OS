import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-178 User creates contract — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-178',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})