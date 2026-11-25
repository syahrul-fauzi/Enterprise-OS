const fs = require('fs');
const path = require('path');

const CAPABILITIES_DIR = path.join(__dirname, 'workspace', 'capabilities');

console.log('=== KALKULASI METRIK REUSE ===\n');

const capabilityDirs = fs.readdirSync(CAPABILITIES_DIR, { withFileTypes: true })
  .filter(dirent => dirent.isDirectory())
  .map(dirent => dirent.name);

let hasManifestCount = 0;
let hasImplCount = 0;
let hasTestCount = 0;
let hasEvidenceCount = 0;

capabilityDirs.forEach(dir => {
  const dirPath = path.join(CAPABILITIES_DIR, dir);
  const files = fs.readdirSync(dirPath);
  
  const hasManifest = files.some(f => f.includes('manifest') || f.includes('capability.json'));
  const hasImpl = files.some(f => f.endsWith('.ts') || f.endsWith('.js'));
  const hasTest = files.some(f => f.includes('test') || f.includes('proof') || f.includes('vitest'));
  const hasEvidence = fs.existsSync(path.join(dirPath, 'evidence')) || files.some(f => f.includes('proof') || f.includes('evidence'));
  
  if (hasManifest) hasManifestCount++;
  if (hasImpl) hasImplCount++;
  if (hasTest) hasTestCount++;
  if (hasEvidence) hasEvidenceCount++;
});

console.log(`Total capability: ${capabilityDirs.length}`);
console.log(`- Dengan manifest: ${hasManifestCount} (${((hasManifestCount / capabilityDirs.length) * 100).toFixed(1)}%)`);
console.log(`- Dengan implementasi: ${hasImplCount} (${((hasImplCount / capabilityDirs.length) * 100).toFixed(1)}%)`);
console.log(`- Dengan test: ${hasTestCount} (${((hasTestCount / capabilityDirs.length) * 100).toFixed(1)}%)`);
console.log(`- Dengan evidence: ${hasEvidenceCount} (${((hasEvidenceCount / capabilityDirs.length) * 100).toFixed(1)}%)`);

// Hitung reuse primitive: berapa banyak capability yang menggunakan pola yang sama
const commonPatterns = [
  'index.ts',
  'vitest.config.ts',
  'package.json',
  'tsconfig.json'
];

const patternCounts = {};
commonPatterns.forEach(pattern => patternCounts[pattern] = 0);

capabilityDirs.forEach(dir => {
  const dirPath = path.join(CAPABILITIES_DIR, dir);
  const files = fs.readdirSync(dirPath);
  commonPatterns.forEach(pattern => {
    if (files.includes(pattern)) patternCounts[pattern]++;
  });
});

console.log('\nPola umum yang digunakan kembali:');
Object.entries(patternCounts).forEach(([pattern, count]) => {
  console.log(`- ${pattern}: muncul di ${count} capability (${((count / capabilityDirs.length) * 100).toFixed(1)}%)`);
});