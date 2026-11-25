const fs = require('fs');
const path = require('path');

const CAPABILITIES_DIR = path.join(__dirname, 'workspace', 'capabilities');

console.log('=== MEMERIKSA SEMUA FILE MANIFEST ===\n');

const capabilityDirs = fs.readdirSync(CAPABILITIES_DIR, { withFileTypes: true })
  .filter(dirent => dirent.isDirectory())
  .map(dirent => dirent.name);

let manifestCount = 0;

capabilityDirs.forEach(dir => {
  const dirPath = path.join(CAPABILITIES_DIR, dir);
  const files = fs.readdirSync(dirPath);
  
  const manifestFiles = files.filter(f => 
    f === 'manifest.json' || 
    f === 'capability.json' || 
    f === 'eos-capability.json' ||
    f.includes('capability')
  );
  
  if (manifestFiles.length > 0) {
    manifestCount++;
    console.log(`- ${dir}: ${manifestFiles.join(', ')}`);
  }
});

console.log(`\nTotal capability dengan manifest: ${manifestCount}`);