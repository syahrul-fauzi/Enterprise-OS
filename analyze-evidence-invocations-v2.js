const fs = require('fs');

const logPaths = [
  '/home/ios-id/eos/workspace/foundation/runtime/runtime-invocations.jsonl',
  '/home/ios-id/eos/workspace/capabilities/observability/evidence/verification/runtime-invocations.jsonl'
];

let allEvidenceInvocations = [];

logPaths.forEach(logPath => {
  try {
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
    
    console.log(`Found ${invocations.length} evidence-registry invocations in ${logPath}`);
    allEvidenceInvocations = allEvidenceInvocations.concat(invocations);
  } catch (e) {
    console.log(`Error reading ${logPath}: ${e.message}`);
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
  
  allEvidenceInvocations.forEach(inv => {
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
    if (inv.timestamp_utc) {
      timestamps.push(new Date(inv.timestamp_utc));
    }
  });
  
  console.log('Operation breakdown:');
  Object.entries(operationBreakdown).forEach(([op, stats]) => {
    const successRate = ((stats.success / stats.total) * 100).toFixed(2);
    console.log(`  - ${op}: ${stats.total} total, ${stats.success} success, ${stats.failed} failed (${successRate}% success)`);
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
  console.log('Sample invocations:');
  allEvidenceInvocations.slice(0, 5).forEach((inv, idx) => {
    const timestamp = inv.timestamp_utc || inv.timestamp || 'not recorded';
    console.log(`  ${idx + 1}. Operation: ${inv.operationId || inv.operation_id}, Success: ${inv.success}, Timestamp: ${timestamp}`);
    console.log(`     Source: ${inv.sourceRef || inv.source_ref || 'unknown'}`);
    console.log(`     Input: ${JSON.stringify(inv.input).substring(0, 100)}...`);
  });
} else {
  console.log('No evidence-registry invocations found in any log files.');
}