const fs = require('fs');
const path = require('path');

const REGISTRY_REPORT = path.join(__dirname, 'workspace', 'foundation', 'evidence', 'registry', 'capability-registry-report.json');

console.log('=== VERIFIKASI G3 - RESPONSIBILITY VALIDITY ===\n');

const registryReport = JSON.parse(fs.readFileSync(REGISTRY_REPORT, 'utf8'));

console.log('Daftar capability di registry dengan ownership:');
registryReport.capabilities.forEach(cap => {
  console.log(`- ${cap.id}: Owner=${cap.owner || 'UNKNOWN'}, Domain=${cap.domain || 'UNKNOWN'}, Lifecycle=${cap.lifecycle_status || 'UNKNOWN'}`);
});

// Hitung capability yang memiliki owner
const capsWithOwner = registryReport.capabilities.filter(cap => cap.owner);
console.log(`\nCapability yang memiliki owner: ${capsWithOwner.length}/${registryReport.capabilities.length}`);

// Hitung capability yang memiliki domain
const capsWithDomain = registryReport.capabilities.filter(cap => cap.domain);
console.log(`Capability yang memiliki domain: ${capsWithDomain.length}/${registryReport.capabilities.length}`);

// Hitung capability yang memiliki lifecycle status
const capsWithLifecycle = registryReport.capabilities.filter(cap => cap.lifecycle_status);
console.log(`Capability yang memiliki lifecycle status: ${capsWithLifecycle.length}/${registryReport.capabilities.length}`);