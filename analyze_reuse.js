const fs = require('fs');
const path = require('path');

const CAPABILITIES_DIR = path.join(__dirname, 'workspace', 'capabilities');

const reuseCategories = {
  WORK_CORE: 'Work Core & Work continuity',
  CAPABILITY_CONTRACTS: 'Capability contracts & existing implementations',
  EXECUTOR_TASK_PACKAGE: 'Existing executor & Task Package',
  AUTHORIZATION_TENANT: 'Authorization & tenant boundaries',
  EVIDENCE_REGISTRY: 'Evidence Registry',
  WATCHDOG_ASSURANCE: 'Watchdog assurance',
  FACE_CONNECTOR: 'FACE & connector ecosystem'
};

function getCapabilityDirectories() {
  return fs.readdirSync(CAPABILITIES_DIR)
    .filter(dir => fs.statSync(path.join(CAPABILITIES_DIR, dir)).isDirectory())
    .filter(dir => !dir.startsWith('.'));
}

function analyzeReuse(capId) {
  const capPath = path.join(CAPABILITIES_DIR, capId);
  const definitionPath = path.join(capPath, 'definition', 'capability.yaml');
  const implementationPath = path.join(capPath, 'implementation');
  
  let definitionContent = '';
  let implementationContent = '';
  
  if (fs.existsSync(definitionPath)) {
    definitionContent = fs.readFileSync(definitionPath, 'utf8');
  }
  
  if (fs.existsSync(implementationPath)) {
    const implFiles = fs.readdirSync(implementationPath);
    implFiles.forEach(file => {
      const filePath = path.join(implementationPath, file);
      if (fs.statSync(filePath).isFile()) {
        implementationContent += fs.readFileSync(filePath, 'utf8');
      }
    });
  }
  
  const reuseList = [];
  
  if (definitionContent.includes('work') || implementationContent.includes('Work') || implementationContent.includes('work-core')) {
    reuseList.push(reuseCategories.WORK_CORE);
  }
  
  if (fs.existsSync(path.join(implementationPath, 'contracts')) || definitionContent.includes('contract')) {
    reuseList.push(reuseCategories.CAPABILITY_CONTRACTS);
  }
  
  if (implementationContent.includes('execute') || implementationContent.includes('task') || implementationContent.includes('executor')) {
    reuseList.push(reuseCategories.EXECUTOR_TASK_PACKAGE);
  }
  
  if (definitionContent.includes('auth') || definitionContent.includes('tenant') || implementationContent.includes('authorization')) {
    reuseList.push(reuseCategories.AUTHORIZATION_TENANT);
  }
  
  if (fs.existsSync(path.join(capPath, 'evidence')) || definitionContent.includes('evidence') || implementationContent.includes('EvidenceRegistry')) {
    reuseList.push(reuseCategories.EVIDENCE_REGISTRY);
  }
  
  if (definitionContent.includes('watchdog') || implementationContent.includes('Watchdog') || definitionContent.includes('assurance')) {
    reuseList.push(reuseCategories.WATCHDOG_ASSURANCE);
  }
  
  if (definitionContent.includes('FACE') || definitionContent.includes('connector') || implementationContent.includes('face')) {
    reuseList.push(reuseCategories.FACE_CONNECTOR);
  }
  
  return {
    id: capId,
    reuseFound: reuseList,
    reuseCount: reuseList.length
  };
}

function main() {
  const capabilities = getCapabilityDirectories();
  const results = [];
  
  console.log(`Analyzing reuse patterns for ${capabilities.length} capabilities...\n`);
  
  capabilities.forEach(capId => {
    const analysis = analyzeReuse(capId);
    results.push(analysis);
    console.log(`- ${capId}: ${analysis.reuseCount} reuse patterns found`);
    analysis.reuseFound.forEach(r => console.log(`  - ${r}`));
  });
  
  console.log('\n=== Reuse Distribution ===');
  const distribution = {};
  Object.values(reuseCategories).forEach(cat => distribution[cat] = 0);
  
  results.forEach(r => {
    r.reuseFound.forEach(cat => {
      distribution[cat]++;
    });
  });
  
  Object.entries(distribution).forEach(([cat, count]) => {
    console.log(`${cat}: ${count} capabilities`);
  });
  
  const totalReuse = results.reduce((sum, r) => sum + r.reuseCount, 0);
  const avgReuse = (totalReuse / results.length).toFixed(2);
  console.log(`\nTotal reuse instances: ${totalReuse}`);
  console.log(`Average reuse per capability: ${avgReuse}`);
  
  const outputPath = path.join(__dirname, 'reuse-analysis-results.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\nResults saved to ${outputPath}`);
}

main();