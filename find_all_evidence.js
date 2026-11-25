const fs = require('fs');
const path = require('path');

const CAPABILITIES_DIR = path.join(__dirname, 'workspace', 'capabilities');

console.log('=== MENCARI SEMUA FILE EVIDENCE DI SETIAP CAPABILITY ===\n');

const capsWithEvidenceFiles = [];

const capabilityDirs = fs.readdirSync(CAPABILITIES_DIR, { withFileTypes: true })
  .filter(dirent => dirent.isDirectory())
  .map(dirent => dirent.name);

capabilityDirs.forEach(dir => {
  const dirPath = path.join(CAPABILITIES_DIR, dir);
  const files = fs.readdirSync(dirPath);
  const evidenceFiles = files.filter(f => f.includes('evidence') || f.includes('proof') || f.endsWith('.json'));
  
  if (evidenceFiles.length > 0) {
    capsWithEvidenceFiles.push({ dir, files: evidenceFiles });
    console.log(`- ${dir}: ${evidenceFiles.join(', ')}`);
  }
});

console.log(`\nJumlah capability yang memiliki file evidence: ${capsWithEvidenceFiles.length}`);