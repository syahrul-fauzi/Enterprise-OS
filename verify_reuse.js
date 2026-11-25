const fs = require('fs');
const path = require('path');

// Read reconciliation report
const reconciliationReport = JSON.parse(fs.readFileSync('/home/ios-id/eos/workspace/foundation/evidence/reconciliation-report.json', 'utf8'));

// Calculate reuse metrics
const totalCapabilities = reconciliationReport.total_capabilities_found;
const withManifest = reconciliationReport.capabilities_with_manifest;
const withImplementation = reconciliationReport.capabilities_with_implementation;
const withTests = reconciliationReport.capabilities_with_tests;
const withEvidence = reconciliationReport.capabilities_with_evidence;
const verifiedAllPassed = reconciliationReport.capabilities_verified_all_passed;

console.log('REUSE ANALYSIS:');
console.log('Total capabilities:', totalCapabilities);
console.log('With manifest:', withManifest, `(${((withManifest/totalCapabilities)*100).toFixed(1)}%)`);
console.log('With implementation:', withImplementation, `(${((withImplementation/totalCapabilities)*100).toFixed(1)}%)`);
console.log('With tests:', withTests, `(${((withTests/totalCapabilities)*100).toFixed(1)}%)`);
console.log('With evidence:', withEvidence, `(${((withEvidence/totalCapabilities)*100).toFixed(1)}%)`);
console.log('Verified all passed:', verifiedAllPassed, `(${((verifiedAllPassed/totalCapabilities)*100).toFixed(1)}%)`);
console.log('');

// Calculate reuse percentage formula
const reusePercentage = (withImplementation / totalCapabilities);
console.log('Reuse percentage formula: (capabilities_with_implementation / total_capabilities_found)');
console.log('Reuse percentage:', reusePercentage, `(${((reusePercentage)*100).toFixed(1)}%)`);
console.log('');

// Verify status distribution
const statusCounts = {};
reconciliationReport.capability_inventory.forEach(cap => {
  statusCounts[cap.reconciliation_status] = (statusCounts[cap.reconciliation_status] || 0) + 1;
});
console.log('Status distribution:');
Object.entries(statusCounts).forEach(([status, count]) => {
  console.log(`- ${status}: ${count}`);
});