const fs = require('fs');
const path = require('path');

const GLOBAL_INVOCATION_PATH = '/home/ios-id/eos/workspace/foundation/runtime/runtime-invocations.jsonl';

function parseInvocations(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, 'utf8');
  return content.split('\n')
    .filter(line => line.trim())
    .map(line => {
      try { return JSON.parse(line); }
      catch (e) { return null; }
    })
    .filter(inv => inv !== null);
}

const invocations = parseInvocations(GLOBAL_INVOCATION_PATH);
console.log('Total invocations:', invocations.length);

const evidenceInvocations = invocations.filter(inv => {
  const capability = (inv.capability_id || inv.capability || '').toLowerCase();
  const operation = (inv.operation_id || inv.operation || '').toLowerCase();
  const sourceRef = (inv.source_ref || '').toLowerCase();
  return capability.includes('evidence') || capability.includes('registry') || 
         operation.includes('evidence') || operation.includes('registry') ||
         sourceRef.includes('evidence') || sourceRef.includes('registry');
});

console.log('Evidence invocations found:', evidenceInvocations.length);
evidenceInvocations.forEach((inv, i) => {
  console.log(`\nInvocation ${i+1}:`);
  console.log('capability_id:', inv.capability_id);
  console.log('operation_id:', inv.operation_id);
  console.log('source_ref:', inv.source_ref);
  console.log('consumer_id:', inv.consumer_id);
  console.log('success:', inv.success);
});