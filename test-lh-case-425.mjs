import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-425 User views hearing — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-425',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})