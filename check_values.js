const fs = require('fs');
const reconciliationReport = JSON.parse(fs.readFileSync('/home/ios-id/eos/workspace/foundation/evidence/reconciliation-report.json', 'utf8'));

console.log('Top-level fields:');
Object.entries(reconciliationReport).forEach(([key, value]) => {
  if (typeof value !== 'object') {
    console.log(`- ${key}: ${value}`);
  }
});
console.log('');

// Calculate from inventory
const inventory = reconciliationReport.capability_inventory;
const totalCapabilities = inventory.length;
const withManifest = inventory.filter(cap => cap.has_manifest).length;
const withImplementation = inventory.filter(cap => cap.has_implementation).length;
const withTests = inventory.filter(cap => cap.has_tests).length;
const withEvidence = inventory.filter(cap => cap.has_evidence).length;
const verifiedAllPassed = inventory.filter(cap => cap.reconciliation_status === 'VERIFIED_ALL_PASSED').length;

console.log('Calculated from inventory:');
console.log('Total capabilities:', totalCapabilities);
console.log('With manifest:', withManifest, `(${((withManifest/totalCapabilities)*100).toFixed(1)}%)`);
console.log('With implementation:', withImplementation, `(${((withImplementation/totalCapabilities)*100).toFixed(1)}%)`);
console.log('With tests:', withTests, `(${((withTests/totalCapabilities)*100).toFixed(1)}%)`);
console.log('With evidence:', withEvidence, `(${((withEvidence/totalCapabilities)*100).toFixed(1)}%)`);
console.log('Verified all passed:', verifiedAllPassed, `(${((verifiedAllPassed/totalCapabilities)*100).toFixed(1)}%)`);
console.log('');

// Reuse percentage
const reusePercentage = (withImplementation / totalCapabilities);
console.log('Reuse percentage:', reusePercentage, `(${((reusePercentage)*100).toFixed(1)}%)`);