const fs = require('fs');
const path = require('path');

const registryPath = path.join(__dirname, 'workspace', 'foundation', 'evidence', 'registry', 'capability-registry-report.json');

console.log('=== VERIFIKASI G3 — RESPONSIBILITY VALIDITY ===\n');

const registryReport = JSON.parse(fs.readFileSync(registryPath, 'utf8'));

console.log('Summary registry:');
console.log(`- Total capabilities terdaftar: ${registryReport.summary.total_capabilities}`);
console.log(`- Dengan owner: ${registryReport.summary.with_owner}`);
console.log(`- Owner missing: ${registryReport.summary.owner_missing}`);

console.log('\n=== Detail ownership per capability ===');
registryReport.capabilities.forEach(cap => {
  console.log(`- ${cap.id}:`);
  console.log(`  Owner: ${cap.owner}`);
  console.log(`  Lifecycle stage: ${cap.lifecycle_stage}`);
  console.log(`  Stability: ${cap.stability}`);
  console.log(`  Governance status: ${cap.governance_status}`);
});