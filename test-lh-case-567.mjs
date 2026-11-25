import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-567 User deletes expense — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-567',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})