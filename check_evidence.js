const fs = require('fs');
const reconciliationReport = JSON.parse(fs.readFileSync('/home/ios-id/eos/workspace/foundation/evidence/reconciliation-report.json', 'utf8'));

console.log('Capabilities with evidence:');
reconciliationReport.capability_inventory
  .filter(cap => cap.has_evidence)
  .forEach(cap => {
    console.log(`- ${cap.id}: status=${cap.reconciliation_status}, has_manifest=${cap.has_manifest}, has_implementation=${cap.has_implementation}, has_tests=${cap.has_tests}`);
  });
console.log('');

console.log('Capabilities VERIFIED_ALL_PASSED:');
reconciliationReport.capability_inventory
  .filter(cap => cap.reconciliation_status === 'VERIFIED_ALL_PASSED')
  .forEach(cap => {
    console.log(`- ${cap.id}: has_manifest=${cap.has_manifest}, has_implementation=${cap.has_implementation}, has_tests=${cap.has_tests}, has_evidence=${cap.has_evidence}`);
  });