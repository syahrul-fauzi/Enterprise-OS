const fs = require('fs');
const path = require('path');

const capabilitiesDir = path.join(__dirname, 'workspace', 'capabilities');
const reconciliationPath = path.join(__dirname, 'workspace', 'foundation', 'evidence', 'reconciliation-report.json');

console.log('=== VERIFIKASI EVIDENCE CLASSIFICATION ===\n');

const reconciliationReport = JSON.parse(fs.readFileSync(reconciliationPath, 'utf8'));
const capabilityInventory = reconciliationReport.capability_inventory || [];

console.log('Distribusi status capability:');
const statusCounts = {};
capabilityInventory.forEach(cap => {
  const status = cap.reconciliation_status;
  statusCounts[status] = (statusCounts[status] || 0) + 1;
});
Object.entries(statusCounts).forEach(([status, count]) => {
  console.log(`- ${status}: ${count}`);
});

console.log('\n=== Pemeriksaan keberadaan file evidence per capability ===');
let evidenceCount = 0;
capabilityInventory.forEach(cap => {
  const capPath = path.join(capabilitiesDir, cap.id);
  const evidencePath = path.join(capPath, 'evidence');
  const hasEvidenceDir = fs.existsSync(evidencePath) && fs.readdirSync(evidencePath).length > 0;
  if (hasEvidenceDir) evidenceCount++;
  console.log(`- ${cap.id}: Status=${cap.reconciliation_status} | has_evidence (report)=${cap.has_evidence} | Evidence dir=${hasEvidenceDir ? '✅ ADA' : '❌ TIDAK ADA'}`);
});

console.log(`\nTotal capability dengan explicit evidence (dari pemeriksaan direktori): ${evidenceCount}`);
console.log(`Total capability dengan has_evidence=true (dari laporan): ${capabilityInventory.filter(cap => cap.has_evidence).length}`);