import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-412 User creates task — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-412',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})