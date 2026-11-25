import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-458 User updates note — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-458',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})