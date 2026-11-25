const fs = require('fs');
const path = require('path');

// Read reconciliation report
const reconciliationReport = JSON.parse(fs.readFileSync('/home/ios-id/eos/workspace/foundation/evidence/reconciliation-report.json', 'utf8'));

// Read registry report
const registryReport = JSON.parse(fs.readFileSync('/home/ios-id/eos/workspace/foundation/evidence/registry/capability-registry-report.json', 'utf8'));

// Get all capability IDs from reconciliation
const allCapabilities = reconciliationReport.capability_inventory.map(cap => cap.id).sort();

// Get capability IDs from registry
const registryCapabilities = registryReport.capabilities.map(cap => cap.id).sort();

console.log('Total capabilities found in reconciliation:', allCapabilities.length);
console.log('Total capabilities in registry:', registryCapabilities.length);
console.log('');

// Find capabilities not in registry
const notInRegistry = allCapabilities.filter(id => !registryCapabilities.includes(id)).sort();
console.log('Capabilities NOT in registry:');
notInRegistry.forEach(id => {
  const cap = reconciliationReport.capability_inventory.find(c => c.id === id);
  console.log(`- ${id}: has_manifest=${cap.has_manifest}, has_implementation=${cap.has_implementation}, has_tests=${cap.has_tests}, has_evidence=${cap.has_evidence}, status=${cap.reconciliation_status}`);
});
console.log('');

// Find capabilities in registry
const inRegistry = allCapabilities.filter(id => registryCapabilities.includes(id)).sort();
console.log('Capabilities IN registry:');
inRegistry.forEach(id => {
  const cap = reconciliationReport.capability_inventory.find(c => c.id === id);
  console.log(`- ${id}: has_manifest=${cap.has_manifest}, has_implementation=${cap.has_implementation}, has_tests=${cap.has_tests}, has_evidence=${cap.has_evidence}, status=${cap.reconciliation_status}`);
});