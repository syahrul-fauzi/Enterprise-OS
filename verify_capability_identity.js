const fs = require('fs');
const path = require('path');

const capabilitiesDir = path.join(__dirname, 'workspace', 'capabilities');

console.log('=== VERIFIKASI IDENTITAS DAN KEUNIKAN CAPABILITY ===\n');

const capabilityDirs = fs.readdirSync(capabilitiesDir, { withFileTypes: true })
  .filter(dirent => dirent.isDirectory())
  .map(dirent => dirent.name)
  .sort();

console.log(`Total direktori ditemukan: ${capabilityDirs.length}\n`);

const duplicates = [];
const seen = new Set();

capabilityDirs.forEach(dir => {
  if (seen.has(dir)) {
    duplicates.push(dir);
  } else {
    seen.add(dir);
  }
});

if (duplicates.length > 0) {
  console.log('DUPLIKAT DITEMUKAN:');
  duplicates.forEach(d => console.log(`- ${d}`));
} else {
  console.log('✅ Tidak ada duplikat direktori capability\n');
}

console.log('Daftar semua capability:');
capabilityDirs.forEach((dir, index) => {
  console.log(`${index + 1}. ${dir}`);
});

const specialDirs = capabilityDirs.filter(d => d === 'products' || d === 'requirements-registry');
if (specialDirs.length > 0) {
  console.log('\n=== DIREKTORI KHUSUS (bukan capability operasional) ===');
  specialDirs.forEach(d => {
    const fullPath = path.join(capabilitiesDir, d);
    const files = fs.readdirSync(fullPath);
    console.log(`- ${d}: ${files.length} file di dalam`);
  });
}