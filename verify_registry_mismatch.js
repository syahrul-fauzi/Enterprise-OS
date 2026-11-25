const fs = require('fs');
const path = require('path');

const capabilitiesDir = path.join(__dirname, 'workspace', 'capabilities');
const registryPath = path.join(__dirname, 'workspace', 'foundation', 'evidence', 'registry', 'capability-registry-report.json');

console.log('=== VERIFIKASI REGISTRY MISMATCH ===\n');

const capabilityDirs = fs.readdirSync(capabilitiesDir, { withFileTypes: true })
  .filter(dirent => dirent.isDirectory())
  .map(dirent => dirent.name)
  .sort();

const registryReport = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
const registryCapIds = registryReport.capabilities.map(cap => cap.id).sort();

console.log(`Jumlah capability di direktori: ${capabilityDirs.length}`);
console.log(`Jumlah capability di registry: ${registryCapIds.length}\n`);

const notInRegistry = capabilityDirs.filter(dir => !registryCapIds.includes(dir));
const notInDirectory = registryCapIds.filter(id => !capabilityDirs.includes(id));

console.log(`Capability di direktori tapi TIDAK di registry (${notInRegistry.length}):`);
notInRegistry.forEach(id => console.log(`- ${id}`));

console.log(`\nCapability di registry tapi TIDAK di direktori (${notInDirectory.length}):`);
notInDirectory.forEach(id => console.log(`- ${id}`));

console.log('\n=== Detail registry entries ===');
registryReport.capabilities.forEach(cap => {
  const existsInDir = capabilityDirs.includes(cap.id);
  console.log(`- ${cap.id}: ${existsInDir ? '✅ ADA di direktori' : '❌ TIDAK ADA di direktori'} | Nama di registry: ${cap.name}`);
});