const fs = require('fs');
const path = require('path');

const CAPABILITIES_DIR = path.join(__dirname, 'workspace', 'capabilities');

console.log('=== MEMERIKSA FILE EVIDENCE AKTUAL DI SETIAP CAPABILITY ===\n');

const capabilityDirs = fs.readdirSync(CAPABILITIES_DIR, { withFileTypes: true })
  .filter(dirent => dirent.isDirectory())
  .map(dirent => dirent.name);

const capsWithEvidenceFiles = [];

capabilityDirs.forEach(dir => {
  const dirPath = path.join(CAPABILITIES_DIR, dir);
  const files = fs.readdirSync(dirPath);
  
  // Cek direktori evidence atau file bukti
  const hasEvidenceDir = fs.existsSync(path.join(dirPath, 'evidence'));
  const hasProofFiles = files.some(f => f.includes('proof') || f.includes('evidence') || f.includes('golden'));
  const hasEvidenceMd = files.some(f => f.includes('evidence') && f.endsWith('.md'));
  
  if (hasEvidenceDir || hasProofFiles || hasEvidenceMd) {
    capsWithEvidenceFiles.push(dir);
    console.log(`- ${dir}: evidence dir=${hasEvidenceDir}, proof files=${hasProofFiles}, evidence md=${hasEvidenceMd}`);
  }
});

console.log(`\nTotal capability dengan file evidence aktual: ${capsWithEvidenceFiles.length}`);
console.log(`Daftar: ${capsWithEvidenceFiles.join(', ')}`);