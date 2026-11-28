const fs = require('fs');

const logContent = fs.readFileSync('/home/ios-id/eos/workspace/capabilities/observability/evidence/verification/runtime-invocations.jsonl', 'utf8');
const logLines = logContent.split('\n').filter(line => line.trim() !== '');

const evidenceInvocations = logLines
  .map(line => {
    try {
      return JSON.parse(line);
    } catch (e) {
      return null;
    }
  })
  .filter(entry => entry && (entry.capabilityId === 'evidence-registry' || entry.capability_id === 'evidence-registry'));

console.log('=== EVIDENCE REGISTRY INVOCATION ANALYSIS ===');
console.log(`Total invocations found: ${evidenceInvocations.length}`);
console.log('');

if (evidenceInvocations.length > 0) {
  const operationBreakdown = {};
  let totalSuccess = 0;
  let totalFailed = 0;
  
  evidenceInvocations.forEach(inv => {
    const op = inv.operationId || inv.operation_id;
    if (!operationBreakdown[op]) {
      operationBreakdown[op] = { total: 0, success: 0, failed: 0 };
    }
    operationBreakdown[op].total++;
    if (inv.success) {
      operationBreakdown[op].success++;
      totalSuccess++;
    } else {
      operationBreakdown[op].failed++;
      totalFailed++;
    }
  });
  
  console.log('Operation breakdown:');
  Object.entries(operationBreakdown).forEach(([op, stats]) => {
    const successRate = ((stats.success / stats.total) * 100).toFixed(2);
    console.log(`  - ${op}: ${stats.total} total, ${stats.success} success, ${stats.failed} failed (${successRate}% success)`);
  });
  
  console.log('');
  console.log('Overall availability:');
  const totalInvocations = evidenceInvocations.length;
  const overallSuccessRate = ((totalSuccess / totalInvocations) * 100).toFixed(2);
  console.log(`  Total invocations: ${totalInvocations}`);
  console.log(`  Successful: ${totalSuccess}`);
  console.log(`  Failed: ${totalFailed}`);
  console.log(`  Overall success rate: ${overallSuccessRate}%`);
  
  console.log('');
  console.log('Sample invocations:');
  evidenceInvocations.slice(0, 5).forEach((inv, idx) => {
    console.log(`  ${idx + 1}. Operation: ${inv.operationId || inv.operation_id}, Success: ${inv.success}, Timestamp: ${inv.timestamp || 'not recorded'}`);
  });
} else {
  console.log('No evidence-registry invocations found in the log file.');
  console.log('');
  console.log('All capabilities present in log:');
  const allCapabilities = new Set();
  logLines.forEach(line => {
    try {
      const entry = JSON.parse(line);
      const cap = entry.capabilityId || entry.capability_id;
      if (cap) allCapabilities.add(cap);
    } catch (e) {}
  });
  console.log(Array.from(allCapabilities).join(', '));
}