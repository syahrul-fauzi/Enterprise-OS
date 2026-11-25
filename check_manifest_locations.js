const fs = require('fs');
const path = require('path');

const capabilitiesDir = '/home/ios-id/eos/workspace/capabilities';

// Get all capability directories
const capabilityDirs = fs.readdirSync(capabilitiesDir)
  .filter(dir => fs.statSync(path.join(capabilitiesDir, dir)).isDirectory())
  .sort();

console.log('Checking manifest locations:');
let manifestCount = 0;
capabilityDirs.forEach(dir => {
  const dirPath = path.join(capabilitiesDir, dir);
  
  // Check for manifest.json in any subdirectory
  const findManifest = (currentPath) => {
    if (!fs.existsSync(currentPath)) return false;
    const files = fs.readdirSync(currentPath);
    for (const file of files) {
      const fullPath = path.join(currentPath, file);
      if (file === 'manifest.json' && fs.statSync(fullPath).isFile()) {
        return fullPath;
      }
      if (fs.statSync(fullPath).isDirectory()) {
        const result = findManifest(fullPath);
        if (result) return result;
      }
    }
    return false;
  };
  
  const manifestPath = findManifest(dirPath);
  if (manifestPath) {
    manifestCount++;
    console.log(`- ${dir}: found manifest at ${manifestPath}`);
  }
});
console.log('');
console.log(`Total capabilities with manifest: ${manifestCount}`);