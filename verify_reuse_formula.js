const fs = require('fs');
const path = require('path');

const capabilitiesDir = path.join(__dirname, 'workspace', 'capabilities');

console.log('=== VERIFIKASI FORMULA REUSE ===\n');

const capabilityDirs = fs.readdirSync(capabilitiesDir, { withFileTypes: true })
  .filter(dirent => dirent.isDirectory())
  .map(dirent => dirent.name)
  .sort();

let hasManifest = 0;
let hasImplementation = 0;
let hasTests = 0;
let hasEvidence = 0;

capabilityDirs.forEach(dir => {
  const capPath = path.join(capabilitiesDir, dir);
  
  const manifestPath = path.join(capPath, 'definition', 'capability.yaml');
  const implPath = path.join(capPath, 'implementation');
  const testPath = path.join(capPath, 'test');
  const evidencePath = path.join(capPath, 'evidence');
  
  const manifestExists = fs.existsSync(manifestPath);
  const hasImpl = fs.existsSync(implPath) && fs.readdirSync(implPath).length > 0;
  const hasTest = fs.existsSync(testPath) && fs.readdirSync(testPath).length > 0;
  const hasEvid = fs.existsSync(evidencePath) && fs.readdirSync(evidencePath).length > 0;
  
  if (manifestExists) hasManifest++;
  if (hasImpl) hasImplementation++;
  if (hasTest) hasTests++;
  if (hasEvid) hasEvidence++;
  
  console.log(`- ${dir}: Manifest=${manifestExists ? '✅' : '❌'} | Impl=${hasImpl ? '✅' : '❌'} | Test=${hasTest ? '✅' : '❌'} | Evidence=${hasEvid ? '✅' : '❌'}`);
});

console.log('\n=== HASIL PERHITUNGAN ===');
console.log(`Total capability: ${capabilityDirs.length}`);
console.log(`Manifest: ${hasManifest}/${capabilityDirs.length} = ${((hasManifest / capabilityDirs.length) * 100).toFixed(1)}%`);
console.log(`Implementasi: ${hasImplementation}/${capabilityDirs.length} = ${((hasImplementation / capabilityDirs.length) * 100).toFixed(1)}%`);
console.log(`Test: ${hasTests}/${capabilityDirs.length} = ${((hasTests / capabilityDirs.length) * 100).toFixed(1)}%`);
console.log(`Evidence: ${hasEvidence}/${capabilityDirs.length} = ${((hasEvidence / capabilityDirs.length) * 100).toFixed(1)}%`);