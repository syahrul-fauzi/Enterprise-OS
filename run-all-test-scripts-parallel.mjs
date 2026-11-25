import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const rootDir = '/home/ios-id/eos';
const testScripts = [
  'test-full-system-replay-consistency.mjs',
  'test-g3c-independent-attestation.mjs',
  'test-g3c-plus-product-slice.mjs',
  'test-g4-architecture-baseline.mjs',
  'test-g5-evidence-chain.mjs',
  'test-g6-full-system-replay.mjs',
  'test-ws01-structural-consistency.mjs',
  'test-ws03-determinism-standalone.mjs',
  'test-ws03-determinism.mjs',
  'test-ws08-runtime-lifecycle.mjs',
  'test-ws09-contract-ownership.mjs',
  'test-face-capability.mjs',
  'test-face-verification.mjs',
  'test-evidence-engine.mjs',
  'test-dependency-engine.mjs',
  'test-recon.mjs',
  'test-self-execution.mjs',
  'test-verification.mjs',
  'test-product-slice.mjs',
  'test-face.mjs',
  'test-command-center.mjs',
  'test-product-slice-lh-case-001.mjs',
  'test-lh-case-001.mjs',
  'test-lh-case-002.mjs',
  'test-lh-case-003.mjs',
  'test-lh-case-004.mjs',
  'test-lh-case-005.mjs',
  'test-lh-case-006.mjs',
  'test-lh-case-007.mjs',
  'test-lh-case-008.mjs',
  'test-lh-case-009.mjs',
  'test-lh-case-010.mjs',
  'test-lh-case-011.mjs',
  'test-lh-case-012.mjs',
  'test-lh-case-013.mjs',
  'test-lh-case-014.mjs',
  'test-lh-case-015.mjs',
  'test-lh-case-016.mjs',
  'test-lh-case-017.mjs',
  'test-lh-case-018.mjs',
  'test-lh-case-019.mjs',
  'test-lh-case-020.mjs',
  'test-lh-case-021.mjs',
  'test-lh-case-022.mjs',
  'test-lh-case-023.mjs',
  'test-lh-case-024.mjs',
  'test-lh-case-025.mjs',
  'test-lh-case-026.mjs',
  'test-lh-case-027.mjs',
  'test-lh-case-028.mjs',
  'test-lh-case-029.mjs',
  'test-lh-case-030.mjs',
  'test-lh-case-031.mjs',
  'test-lh-case-032.mjs',
  'test-lh-case-033.mjs',
  'test-lh-case-034.mjs',
  'test-lh-case-035.mjs',
  'test-lh-case-036.mjs',
  'test-lh-case-037.mjs',
  'test-lh-case-038.mjs',
  'test-lh-case-039.mjs',
  'test-lh-case-040.mjs',
  'test-lh-case-041.mjs',
  'test-lh-case-042.mjs',
  'test-lh-case-043.mjs',
  'test-lh-case-044.mjs',
  'test-lh-case-045.mjs',
  'test-lh-case-046.mjs',
  'test-lh-case-047.mjs',
  'test-lh-case-048.mjs',
  'test-lh-case-049.mjs',
  'test-lh-case-050.mjs',
  'test-lh-case-051.mjs',
  'test-lh-case-052.mjs',
  'test-lh-case-053.mjs',
  'test-lh-case-054.mjs',
  'test-lh-case-055.mjs',
  'test-lh-case-056.mjs',
  'test-lh-case-057.mjs',
  'test-lh-case-058.mjs',
  'test-lh-case-059.mjs',
  'test-lh-case-060.mjs',
  'test-lh-case-061.mjs',
  'test-lh-case-062.mjs',
  'test-lh-case-063.mjs',
  'test-lh-case-064.mjs',
  'test-lh-case-065.mjs',
  'test-lh-case-066.mjs',
  'test-lh-case-067.mjs',
  'test-lh-case-068.mjs',
  'test-lh-case-069.mjs',
  'test-lh-case-070.mjs',
  'test-lh-case-071.mjs',
  'test-lh-case-072.mjs',
  'test-lh-case-073.mjs',
  'test-lh-case-074.mjs',
  'test-lh-case-075.mjs',
  'test-lh-case-076.mjs',
  'test-lh-case-077.mjs',
  'test-lh-case-078.mjs',
  'test-lh-case-079.mjs',
  'test-lh-case-080.mjs',
  'test-lh-case-081.mjs',
  'test-lh-case-082.mjs',
  'test-lh-case-083.mjs',
  'test-lh-case-084.mjs',
  'test-lh-case-085.mjs',
  'test-lh-case-086.mjs',
  'test-lh-case-087.mjs',
  'test-lh-case-088.mjs',
  'test-lh-case-089.mjs',
  'test-lh-case-090.mjs',
  'test-lh-case-091.mjs',
  'test-lh-case-092.mjs',
  'test-lh-case-093.mjs',
  'test-lh-case-094.mjs',
  'test-lh-case-095.mjs',
  'test-lh-case-096.mjs',
  'test-lh-case-097.mjs',
  'test-lh-case-099.mjs',
  'test-lh-case-100.mjs',
  'test-lh-case-101.mjs',
  'test-lh-case-102.mjs',
  'test-lh-case-103.mjs',
  'test-lh-case-104.mjs',
  'test-lh-case-105.mjs',
  'test-lh-case-106.mjs',
  'test-lh-case-107.mjs',
  'test-lh-case-108.mjs',
  'test-lh-case-109.mjs',
  'test-lh-case-110.mjs',
  'test-lh-case-111.mjs',
  'test-lh-case-112.mjs',
  'test-lh-case-113.mjs',
  'test-lh-case-114.mjs',
  'test-lh-case-115.mjs',
  'test-lh-case-116.mjs',
  'test-lh-case-117.mjs',
  'test-lh-case-118.mjs',
  'test-lh-case-119.mjs',
  'test-lh-case-120.mjs',
  'test-lh-case-121.mjs',
  'test-lh-case-122.mjs',
  'test-lh-case-123.mjs',
  'test-lh-case-124.mjs',
  'test-lh-case-125.mjs',
  'test-lh-case-126.mjs',
  'test-lh-case-127.mjs',
  'test-lh-case-128.mjs',
  'test-lh-case-129.mjs',
  'test-lh-case-130.mjs',
  'test-lh-case-131.mjs',
  'test-lh-case-132.mjs',
  'test-lh-case-133.mjs',
  'test-lh-case-134.mjs',
  'test-lh-case-135.mjs',
  'test-lh-case-136.mjs',
  'test-lh-case-137.mjs',
  'test-lh-case-138.mjs'
];

console.log('=== RUNNING ALL TEST SCRIPTS IN PARALEL ===\n');

let allPassed = true;
const results = [];

testScripts.forEach(script => {
  console.log(`Running: ${script}`);
  try {
    const output = execSync(`node ${script}`, { cwd: rootDir, encoding: 'utf8' });
    console.log(`✅ PASS: ${script}`);
    results.push({ script, passed: true, output });
  } catch (e) {
    console.log(`❌ FAIL: ${script}`);
    console.log(`   Error: ${e.message}`);
    results.push({ script, passed: false, error: e.message });
    allPassed = false;
  }
});

console.log('\n=== ALL TEST SCRIPTS COMPLETED ===\n');

const passedCount = results.filter(r => r.passed).length;
const failedCount = results.filter(r => !r.passed).length;

console.log(`Total test scripts: ${testScripts.length}`);
console.log(`Passed: ${passedCount}`);
console.log(`Failed: ${failedCount}`);

if (allPassed) {
  console.log('\n✅ ALL TEST SCRIPTS PASSED — 100% PASS RATE VERIFIED!');
  process.exit(0);
} else {
  console.log('\n❌ Some test scripts failed — check output above');
  process.exit(1);
}