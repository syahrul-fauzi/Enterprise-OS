import fs from 'fs';
import path from 'path';
import assert from 'assert';

const rootDir = '/home/ios-id/eos';

console.log('=== G4 ARCHITECTURE BASELINE RECONCILIATION VERIFICATION ===\n');

let testCount = 0;
let passCount = 0;
let failCount = 0;

function test(name, fn) {
  testCount++;
  try {
    fn();
    console.log(`✅ PASS: ${name}`);
    passCount++;
  } catch (e) {
    console.log(`❌ FAIL: ${name}`);
    console.log(`   Error: ${e.message}`);
    failCount++;
  }
}

test('Architecture baseline specification file exists', () => {
  const baselinePath = path.join(rootDir, 'enterprise/specifications/architecture-baseline-v1.yaml');
  assert.ok(fs.existsSync(baselinePath), 'Architecture baseline file exists');
});

test('Architecture baseline has frozen status', () => {
  const baselinePath = path.join(rootDir, 'enterprise/specifications/architecture-baseline-v1.yaml');
  const content = fs.readFileSync(baselinePath, 'utf8');
  assert.ok(content.includes('implementation_baseline_frozen'), 'Baseline has frozen status');
});

test('Architecture baseline has correct ID ARCH-BASELINE-001', () => {
  const baselinePath = path.join(rootDir, 'enterprise/specifications/architecture-baseline-v1.yaml');
  const content = fs.readFileSync(baselinePath, 'utf8');
  assert.ok(content.includes('id: ARCH-BASELINE-001'), 'Baseline has correct ID');
});

test('Architecture policy file exists and is LOCKED', () => {
  const policyPath = path.join(rootDir, 'eos-architecture.policy.md');
  const content = fs.readFileSync(policyPath, 'utf8');
  assert.ok(content.includes('Status: LOCKED'), 'Architecture policy is LOCKED');
});

test('Architecture policy contains all 8 fundamental boundaries', () => {
  const policyPath = path.join(rootDir, 'eos-architecture.policy.md');
  const content = fs.readFileSync(policyPath, 'utf8');
  const requiredBoundaries = ['IDENTITY', 'SEMANTIC', 'AUTHORITY', 'EXECUTION', 'PRESENTATION', 'EVIDENCE', 'OUTCOME', 'CONTINUITY'];
  requiredBoundaries.forEach(boundary => {
    assert.ok(content.includes(boundary), `Policy contains boundary ${boundary}`);
  });
});

test('Architecture policy contains guardrails for new primitives', () => {
  const policyPath = path.join(rootDir, 'eos-architecture.policy.md');
  const content = fs.readFileSync(policyPath, 'utf8');
  assert.ok(content.includes('NEW PRIMITIVE'), 'Policy contains new primitive guardrail');
});

test('Architecture fitness runner script exists', () => {
  const runnerPath = path.join(rootDir, '.eos-scripts/run-architecture-fitness-final.py');
  assert.ok(fs.existsSync(runnerPath), 'Architecture fitness runner exists');
});

test('Architecture fitness checks module exists', () => {
  const checksPath = path.join(rootDir, 'workspace/capabilities/work-core/implementation/utils/architecture-fitness-checks.ts');
  assert.ok(fs.existsSync(checksPath), 'Architecture fitness checks module exists');
});

test('Architecture compliance file exists', () => {
  const compliancePath = path.join(rootDir, 'governance/architecture-compliance.yaml');
  assert.ok(fs.existsSync(compliancePath), 'Architecture compliance file exists');
});

test('Architecture ADRs exist (ADR-0006, ADR-0007)', () => {
  const adr6Path = path.join(rootDir, 'enterprise/decisions/adr/ADR-0006-architecture-baseline-v1.0.md');
  const adr7Path = path.join(rootDir, 'enterprise/decisions/adr/ADR-0007-ekl-baseline-v1.0.md');
  assert.ok(fs.existsSync(adr6Path), 'ADR-0006 exists');
  assert.ok(fs.existsSync(adr7Path), 'ADR-0007 exists');
});

test('Architecture lock check file exists', () => {
  const lockCheckPath = path.join(rootDir, 'workspace/architecture-lock-check.txt');
  assert.ok(fs.existsSync(lockCheckPath), 'Architecture lock check file exists');
});

test('Capability architecture model exists', () => {
  const capabilityArchPath = path.join(rootDir, '.eos-state/intelligence/capability-architecture.json');
  assert.ok(fs.existsSync(capabilityArchPath), 'Capability architecture model exists');
});

test('Architecture governance detection model exists', () => {
  const governanceModelPath = path.join(rootDir, '.eos-state/intelligence/architecture-governance-detection-model.json');
  assert.ok(fs.existsSync(governanceModelPath), 'Architecture governance detection model exists');
});

test('Baseline measurement script exists', () => {
  const baselineScriptPath = path.join(rootDir, 'run_phase3_ws05_sla_baseline_measurement.py');
  assert.ok(fs.existsSync(baselineScriptPath), 'Baseline measurement script exists');
});

test('Architecture fitness baseline JSON exists', () => {
  const fitnessBaselinePath = path.join(rootDir, 'workspace/capabilities/work-core/implementation/utils/fitness-baseline.json');
  assert.ok(fs.existsSync(fitnessBaselinePath), 'Fitness baseline JSON exists');
});

test('Architecture trend verification file exists', () => {
  const trendPath = path.join(rootDir, 'workspace/foundation/evidence/verification/architecture-trend.json');
  assert.ok(fs.existsSync(trendPath), 'Architecture trend verification file exists');
});

test('Architecture fitness verification file exists', () => {
  const fitnessVerificationPath = path.join(rootDir, 'workspace/foundation/evidence/verification/architecture-fitness.json');
  assert.ok(fs.existsSync(fitnessVerificationPath), 'Architecture fitness verification file exists');
});

console.log('\n=== SUMMARY ===');
console.log(`Total tests: ${testCount}`);
console.log(`Passed: ${passCount}`);
console.log(`Failed: ${failCount}`);

if (failCount === 0) {
  console.log('✅ ALL TESTS PASSED — G4 Architecture Baseline Reconciliation verified!');
  process.exit(0);
} else {
  console.log('❌ Some tests failed — check output above');
  process.exit(1);
}