const fs = require('fs');
const path = require('path');

const capabilitiesDir = path.join(__dirname, 'workspace', 'capabilities');
const reconciliationPath = path.join(__dirname, 'workspace', 'foundation', 'evidence', 'reconciliation-report.json');

console.log('=== VERIFIKASI G10 — BUSINESS VALUE EVIDENCE ===\n');

const reconciliationReport = JSON.parse(fs.readFileSync(reconciliationPath, 'utf8'));
const capabilityInventory = reconciliationReport.capability_inventory || [];

console.log('Pemeriksaan business outcome dan consumer evidence per capability:\n');

let hasBusinessOutcome = 0;
let hasConsumerEvidence = 0;

capabilityInventory.forEach(cap => {
  const capPath = path.join(capabilitiesDir, cap.id);
  const definitionPath = path.join(capPath, 'definition', 'capability.yaml');
  
  let hasBO = false;
  let hasCE = false;
  
  if (fs.existsSync(definitionPath)) {
    const definitionContent = fs.readFileSync(definitionPath, 'utf8');
    hasBO = definitionContent.includes('business_outcome') || definitionContent.includes('business_value');
    hasCE = definitionContent.includes('consumer') || definitionContent.includes('stakeholder');
  }
  
  if (hasBO) hasBusinessOutcome++;
  if (hasCE) hasConsumerEvidence++;
  
  console.log(`- ${cap.id}: BusinessOutcome=${hasBO ? '✅' : '❌'} | ConsumerEvidence=${hasCE ? '✅' : '❌'}`);
});

console.log('\n=== HASIL PERHITUNGAN ===');
console.log(`Total capability: ${capabilityInventory.length}`);
console.log(`Memiliki business outcome: ${hasBusinessOutcome}/${capabilityInventory.length}`);
console.log(`Memiliki consumer evidence: ${hasConsumerEvidence}/${capabilityInventory.length}`);