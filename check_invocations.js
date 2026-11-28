const fs = require('fs');

const INVOCATION_PATHS = [
  '/home/ios-id/eos/workspace/products/lawyershub/evidence/verification/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/services-id/evidence/verification/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/ilc/evidence/runtime-invocations.jsonl'
];

INVOCATION_PATHS.forEach(path => {
  console.log('\n=== File:', path, '===');
  const content = fs.readFileSync(path, 'utf8');
  content.split('\n').filter(line => line.trim()).forEach(line => {
    const inv = JSON.parse(line);
    console.log('Capability:', inv.capability_id || inv.capability, '| Operation:', inv.operation_id || inv.operation, '| Success:', inv.success || inv.status);
  });
});