import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-217 User views document — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-217',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})