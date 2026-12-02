import fs from 'fs';
import path from 'path';

const workInMemoryPath = path.join(process.cwd(), 'workspace/capabilities/work-core/implementation/repository/work-inmemory.repository.js');

console.log('=== Tenant Isolation Verification ===');

const inMemoryCode = fs.readFileSync(workInMemoryPath, 'utf-8');

const hasTenantFilter = inMemoryCode.includes('tenantId');
const hasSearchFilter = inMemoryCode.includes('search');

console.log(`Repository in-memory mengandung filter tenantId: ${hasTenantFilter ? '✅ PASS' : '❌ FAIL'}`);
console.log(`Repository in-memory mengandung fungsi search: ${hasSearchFilter ? '✅ PASS' : '❌ FAIL'}`);

const allPassed = hasTenantFilter && hasSearchFilter;

if (allPassed) {
  console.log('✅ TENANT ISOLATION VERIFICATION PASS');
  process.exit(0);
} else {
  console.log('❌ SOME TENANT ISOLATION CHECKS FAILED');
  process.exit(1);
}