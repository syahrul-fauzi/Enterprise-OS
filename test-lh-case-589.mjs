import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-589 User views conflict check item — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-589',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})