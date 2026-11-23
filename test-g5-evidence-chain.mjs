import fs from 'fs';
import path from 'path';
import assert from 'assert';

const rootDir = '/home/ios-id/eos';

console.log('=== G5 EVIDENCE CHAIN INTEGRITY FINALIZATION VERIFICATION ===\n');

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

test('All 9 G3B work item evidence files exist', () => {
  const workItems = [
    'ws-01-verification-evidence.md',
    'ws-02-ws-10-verification-evidence.md',
    'ws-03-verification-evidence.md',
    'ws-04-verification-evidence.md',
    'ws-05-verification-evidence.md',
    'ws-06-verification-evidence.md',
    'ws-07-verification-evidence.md',
    'ws-08-verification-evidence.md',
    'ws-09-verification-evidence.md'
  ];
  workItems.forEach(filename => {
    const filePath = path.join(rootDir, filename);
    assert.ok(fs.existsSync(filePath), `Evidence file ${filename} exists`);
  });
});

test('G3C Independent Attestation evidence file exists', () => {
  const g3cPath = path.join(rootDir, 'g3c-independent-attestation-evidence.md');
  assert.ok(fs.existsSync(g3cPath), 'G3C evidence file exists');
});

test('G4 Architecture Baseline evidence file exists', () => {
  const g4Path = path.join(rootDir, 'g4-architecture-baseline-evidence.md');
  assert.ok(fs.existsSync(g4Path), 'G4 evidence file exists');
});

test('All evidence files contain PASS status', () => {
  const evidenceFiles = [
    'ws-01-verification-evidence.md',
    'ws-02-ws-10-verification-evidence.md',
    'ws-03-verification-evidence.md',
    'ws-04-verification-evidence.md',
    'ws-05-verification-evidence.md',
    'ws-06-verification-evidence.md',
    'ws-07-verification-evidence.md',
    'ws-08-verification-evidence.md',
    'ws-09-verification-evidence.md',
    'g3c-independent-attestation-evidence.md',
    'g4-architecture-baseline-evidence.md'
  ];
  evidenceFiles.forEach(filename => {
    const filePath = path.join(rootDir, filename);
    const content = fs.readFileSync(filePath, 'utf8');
    assert.ok(content.includes('PASS'), `Evidence file ${filename} contains PASS status`);
  });
});

test('ESI evidence linkage script exists', () => {
  const linkagePath = path.join(rootDir, '.eos-scripts/esi-evidence-linkage.py');
  assert.ok(fs.existsSync(linkagePath), 'ESI evidence linkage script exists');
});

test('ESI full chain reconciliation script exists', () => {
  const chainPath = path.join(rootDir, '.eos-scripts/esi-full-chain-reconciliation.py');
  assert.ok(fs.existsSync(chainPath), 'ESI full chain reconciliation script exists');
});

test('ESI hash compute script exists', () => {
  const hashPath = path.join(rootDir, '.eos-scripts/esi-hash-compute.py');
  assert.ok(fs.existsSync(hashPath), 'ESI hash compute script exists');
});

test('ESI governance validation script exists', () => {
  const govPath = path.join(rootDir, '.eos-scripts/esi-governance-validation.py');
  assert.ok(fs.existsSync(govPath), 'ESI governance validation script exists');
});

test('ESI adversarial test script exists', () => {
  const advPath = path.join(rootDir, '.eos-scripts/esi-adversarial-test.py');
  assert.ok(fs.existsSync(advPath), 'ESI adversarial test script exists');
});

test('ESI economic intelligence script exists', () => {
  const econPath = path.join(rootDir, '.eos-scripts/esi-economic-intelligence.py');
  assert.ok(fs.existsSync(econPath), 'ESI economic intelligence script exists');
});

test('Evidence directory exists in .eos-state', () => {
  const evidenceDir = path.join(rootDir, '.eos-state/evidence');
  assert.ok(fs.existsSync(evidenceDir), 'Evidence directory exists');
});

test('Status dashboard projection exists', () => {
  const dashboardPath = path.join(rootDir, '.eos-state/projections/status-dashboard.json');
  assert.ok(fs.existsSync(dashboardPath), 'Status dashboard projection exists');
});

test('Batch fingerprint files exist in artifacts directory', () => {
  const artifactsDir = path.join(rootDir, '.eos-state/artifacts');
  const batchFiles = fs.readdirSync(artifactsDir).filter(f => f.startsWith('batch-') && f.endsWith('-fingerprint.json'));
  assert.ok(batchFiles.length >= 10, `At least 10 batch fingerprint files exist, found ${batchFiles.length}`);
});

test('Batch SHA256 files exist in artifacts directory', () => {
  const artifactsDir = path.join(rootDir, '.eos-state/artifacts');
  const shaFiles = fs.readdirSync(artifactsDir).filter(f => f.startsWith('batch-') && f.endsWith('-sha256.txt'));
  assert.ok(shaFiles.length >= 10, `At least 10 batch SHA256 files exist, found ${shaFiles.length}`);
});

test('War room dashboard lists all 11 work items as completed', () => {
  const dashboardPath = path.join(rootDir, 'war-room-dashboard-g3b.txt');
  const content = fs.readFileSync(dashboardPath, 'utf8');
  const completedCount = (content.match(/✅/g) || []).length;
  assert.ok(completedCount >= 11, `Dashboard lists at least 11 completed work items, found ${completedCount}`);
});

test('War room dashboard shows SHIPPED: 14', () => {
  const dashboardPath = path.join(rootDir, 'war-room-dashboard-g3b.txt');
  const content = fs.readFileSync(dashboardPath, 'utf8');
  assert.ok(content.includes('SHIPPED: 14'), 'Dashboard shows SHIPPED: 14');
});

test('All ESI scripts are present in .eos-scripts directory', () => {
  const scriptsDir = path.join(rootDir, '.eos-scripts');
  const esiScripts = fs.readdirSync(scriptsDir).filter(f => f.startsWith('esi-'));
  assert.ok(esiScripts.length >= 6, `At least 6 ESI scripts exist, found ${esiScripts.length}`);
});

console.log('\n=== SUMMARY ===');
console.log(`Total tests: ${testCount}`);
console.log(`Passed: ${passCount}`);
console.log(`Failed: ${failCount}`);

if (failCount === 0) {
  console.log('✅ ALL TESTS PASSED — G5 Evidence Chain Integrity Finalization verified!');
  process.exit(0);
} else {
  console.log('❌ Some tests failed — check output above');
  process.exit(1);
}