const fs = require('fs');
const path = require('path');

const RECONCILIATION_REPORT = path.join(__dirname, 'workspace', 'foundation', 'evidence', 'reconciliation-report.json');

const reconReport = JSON.parse(fs.readFileSync(RECONCILIATION_REPORT, 'utf8'));

console.log('Semua capability dengan has_evidence=true:');
reconReport.capability_inventory.filter(cap => cap.has_evidence).forEach(cap => {
  console.log(`- ${cap.id}: status=${cap.reconciliation_status}`);
});