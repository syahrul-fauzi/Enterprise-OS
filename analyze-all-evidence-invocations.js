const fs = require('fs');
const path = require('path');

const allLogPaths = [
  '/home/ios-id/eos/workspace/foundation/runtime/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/capabilities/observability/evidence/verification/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/capabilities/governance-read-model/evidence/verification/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/issues-ids/evidence/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/value-metering/evidence/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/digital-operations/evidence/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/deal-coordinator/evidence/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/smace/evidence/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/ilc/evidence/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/human-ai-collab/evidence/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/ecommerce-ops/evidence/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/dataops/evidence/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/agentic-work/evidence/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/admin-support/evidence/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/services-id/evidence/verification/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/lawyershub/evidence/verification/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/products/academic/evidence/verification/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/capabilities/requirements-traceability-matrix/evidence/verification/runtime-invocations.jsonl'
];

let allEvidenceInvocations = [];

allLogPaths.forEach(logPath => {
  try {
    if (fs.existsSync(logPath)) {
      const logContent = fs.readFileSync(logPath, 'utf8');
      const logLines = logContent.split('\n').filter(line => line.trim() !== '');
      
      const invocations = logLines
        .map(line => {
          try {
            return JSON.parse(line);
          } catch (e) {
            return null;
          }
        })
        .filter(entry => entry && (entry.capabilityId === 'evidence-registry' || entry.capability_id === 'evidence-registry'));
      
      if (invocations.length > 0) {
        console.log(`Found ${invocations.length} evidence-registry invocations in ${logPath}`);
        allEvidenceInvocations = allEvidenceInvocations.concat(invocations);
      }
    }
  } catch (e) {
    // Skip files that can't be read
  }
});

console.log('');
console.log('=== TOTAL EVIDENCE REGISTRY INVOCATION ANALYSIS ===');
console.log(`Total invocations found across all files: ${allEvidenceInvocations.length}`);
console.log('');

if (allEvidenceInvocations.length > 0) {
  const operationBreakdown = {};
  let totalSuccess = 0;
  let totalFailed = 0;
  const timestamps = [];
  const uniqueConsumers = new Set();
  
  allEvidenceInvocations.forEach(inv => {
    const op = inv.operationId || inv.operation_id;
    const source = inv.sourceRef || inv.source_ref || 'unknown';
    if (!operationBreakdown[op]) {
      operationBreakdown[op] = { total: 0, success: 0, failed: 0, sources: new Set() };
    }
    operationBreakdown[op].total++;
    operationBreakdown[op].sources.add(source);
    if (inv.success) {
      operationBreakdown[op].success++;
      totalSuccess++;
    } else {
      operationBreakdown[op].failed++;
      totalFailed++;
    }
    if (inv.timestamp_utc) {
      timestamps.push(new Date(inv.timestamp_utc));
    }
    if (inv.product_id) {
      uniqueConsumers.add(inv.product_id);
    }
  });
  
  console.log('Operation breakdown:');
  Object.entries(operationBreakdown).forEach(([op, stats]) => {
    const successRate = ((stats.success / stats.total) * 100).toFixed(2);
    console.log(`  - ${op}: ${stats.total} total, ${stats.success} success, ${stats.failed} failed (${successRate}% success)`);
    console.log(`    Sources: ${Array.from(stats.sources).join(', ')}`);
  });
  
  console.log('');
  console.log('Overall availability:');
  const totalInvocations = allEvidenceInvocations.length;
  const overallSuccessRate = ((totalSuccess / totalInvocations) * 100).toFixed(2);
  console.log(`  Total invocations: ${totalInvocations}`);
  console.log(`  Successful: ${totalSuccess}`);
  console.log(`  Failed: ${totalFailed}`);
  console.log(`  Overall success rate: ${overallSuccessRate}%`);
  
  if (timestamps.length > 0) {
    const minTime = new Date(Math.min(...timestamps));
    const maxTime = new Date(Math.max(...timestamps));
    const timeSpanDays = ((maxTime - minTime) / (1000 * 60 * 60 * 24)).toFixed(2);
    console.log('');
    console.log('Time range:');
    console.log(`  Oldest invocation: ${minTime.toISOString()}`);
    console.log(`  Newest invocation: ${maxTime.toISOString()}`);
    console.log(`  Total time span: ${timeSpanDays} days`);
  }
  
  console.log('');
  console.log('Unique consumers:');
  console.log(`  ${Array.from(uniqueConsumers).join(', ')}`);
  
  console.log('');
  console.log('All invocations:');
  allEvidenceInvocations.forEach((inv, idx) => {
    const timestamp = inv.timestamp_utc || inv.timestamp || 'not recorded';
    const product = inv.product_id || 'unknown';
    console.log(`  ${idx + 1}. [${product}] Operation: ${inv.operationId || inv.operation_id}, Success: ${inv.success}, Timestamp: ${timestamp}`);
    console.log(`     Source: ${inv.sourceRef || inv.source_ref || 'unknown'}`);
  });
} else {
  console.log('No evidence-registry invocations found in any log files.');
}