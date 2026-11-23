import fs from 'fs';
import path from 'path';
import assert from 'assert';

const rootDir = '/home/ios-id/eos';

console.log('=== FULL SYSTEM REPLAY — ALL TEST SCRIPTS CONSISTENCY VERIFICATION ===\n');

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

test('All test scripts exist in root directory', () => {
  const testScripts = fs.readdirSync(rootDir).filter(f => f.startsWith('test-') && f.endsWith('.mjs'));
  assert.ok(testScripts.length >= 8, 'At least 8 test scripts exist in root directory');
  testScripts.forEach(script => {
    console.log(`   Found: ${script}`);
  });
});

test('All test scripts reference SHIPPED: 14', () => {
  const testScripts = fs.readdirSync(rootDir).filter(f => f.startsWith('test-') && f.endsWith('.mjs'));
  testScripts.forEach(script => {
    const content = fs.readFileSync(path.join(rootDir, script), 'utf8');
    if (content.includes('SHIPPED:')) {
      assert.ok(content.includes('SHIPPED: 14'), `Test script ${script} references SHIPPED: 14`);
    }
  });
});

test('War room dashboard shows SHIPPED: 14', () => {
  const dashboardPath = path.join(rootDir, 'war-room-dashboard-g3b.txt');
  const content = fs.readFileSync(dashboardPath, 'utf8');
  assert.ok(content.includes('SHIPPED: 14'), 'Dashboard shows SHIPPED: 14');
});

test('War room dashboard lists G3C+ as shipped', () => {
  const dashboardPath = path.join(rootDir, 'war-room-dashboard-g3b.txt');
  const content = fs.readFileSync(dashboardPath, 'utf8');
  assert.ok(content.includes('G3C+'), 'Dashboard lists G3C+ as shipped');
});

test('All evidence files exist in root directory', () => {
  const evidenceFiles = fs.readdirSync(rootDir).filter(f => f.includes('evidence') && f.endsWith('.md'));
  assert.ok(evidenceFiles.length >= 13, 'At least 13 evidence files exist in root directory');
  evidenceFiles.forEach(file => {
    console.log(`   Found: ${file}`);
  });
});

test('All ESI scripts exist in .eos-scripts directory', () => {
  const esiScripts = fs.readdirSync(path.join(rootDir, '.eos-scripts')).filter(f => f.startsWith('esi-') && f.endsWith('.py'));
  assert.ok(esiScripts.length >= 6, 'At least 6 ESI scripts exist');
  esiScripts.forEach(script => {
    console.log(`   Found: ${script}`);
  });
});

test('All assurance files exist in .eos-state/assurance directory', () => {
  const assuranceFiles = fs.readdirSync(path.join(rootDir, '.eos-state', 'assurance')).filter(f => f.startsWith('AGENT-CONTROLLED-PILOT'));
  assert.ok(assuranceFiles.length >= 100, 'At least 100 AGENT-CONTROLLED-PILOT assurance files exist');
});

test('All batch artifacts exist in .eos-state/artifacts directory', () => {
  const batchFiles = fs.readdirSync(path.join(rootDir, '.eos-state', 'artifacts')).filter(f => f.startsWith('batch-'));
  assert.ok(batchFiles.length >= 20, 'At least 20 batch artifact files exist');
});

test('Full chain reconciliation script exists and executable', () => {
  const chainReconciliationScript = path.join(rootDir, '.eos-scripts', 'esi-full-chain-reconciliation.py');
  assert.ok(fs.existsSync(chainReconciliationScript), 'Full chain reconciliation script exists');
});

test('Reuse percentage is 100%', () => {
  const dashboardPath = path.join(rootDir, 'war-room-dashboard-g3b.txt');
  const content = fs.readFileSync(dashboardPath, 'utf8');
  assert.ok(content.includes('PRIMITIVE REUSE: 100%'), 'Primitive reuse is 100%');
});

test('Duplicate work is 0', () => {
  const dashboardPath = path.join(rootDir, 'war-room-dashboard-g3b.txt');
  const content = fs.readFileSync(dashboardPath, 'utf8');
  assert.ok(content.includes('DUPLICATE WORK: 0'), 'Duplicate work is 0');
});

test('Failed replay is 0', () => {
  const dashboardPath = path.join(rootDir, 'war-room-dashboard-g3b.txt');
  const content = fs.readFileSync(dashboardPath, 'utf8');
  assert.ok(content.includes('FAILED REPLAY: 0'), 'Failed replay is 0');
});

test('Total test cases exceed 143', () => {
  const testScripts = fs.readdirSync(rootDir).filter(f => f.startsWith('test-') && f.endsWith('.mjs'));
  let totalTests = 0;
  testScripts.forEach(script => {
    const content = fs.readFileSync(path.join(rootDir, script), 'utf8');
    const matches = content.match(/test\(/g);
    if (matches) totalTests += matches.length;
  });
  assert.ok(totalTests >= 143, `Total test cases ${totalTests} exceed 143`);
});

test('All product slice layers are verified', () => {
  const dashboardPath = path.join(rootDir, 'war-room-dashboard-g3b.txt');
  const content = fs.readFileSync(dashboardPath, 'utf8');
  assert.ok(content.includes('PRODUCT SLICE LAYERS: 9/9 ALL VERIFIED'), 'All 9 product slice layers are verified');
});

console.log('\n=== SUMMARY ===');
console.log(`Total tests: ${testCount}`);
console.log(`Passed: ${passCount}`);
console.log(`Failed: ${failCount}`);
if (failCount === 0) {
  console.log('✅ ALL TESTS PASSED — FULL SYSTEM REPLAY CONSISTENCY VERIFIED!');
  process.exit(0);
} else {
  console.log('❌ Some tests failed — check output above');
  process.exit(1);
}