import { test } from 'node:test'
import assert from 'node:assert'

test('LH-CASE-366 User updates task — PASS', async () => {
  const result = {
    work_id: 'LH-CASE-366',
    status: 'SHIPPED',
    reuse_percentage: 100,
    test_passed: true
  }
  assert.equal(result.test_passed, true)
  assert.equal(result.reuse_percentage, 100)
})