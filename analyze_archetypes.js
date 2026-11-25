const fs = require('fs');
const path = require('path');

const CAPABILITIES_DIR = path.join(__dirname, 'workspace', 'capabilities');

const archetypes = {
  DOMAIN_CAPABILITY: 'Domain Capability',
  EXECUTION_INTENSIVE: 'Execution-intensive',
  EVIDENCE_INTENSIVE: 'Evidence-intensive',
  HUMAN_APPROVAL_INTENSIVE: 'Human-approval-intensive',
  AGENT_ASSISTED: 'Agent-assisted',
  EXTERNAL_SYSTEM_DEPENDENT: 'External-system-dependent'
};

function getCapabilityDirectories() {
  return fs.readdirSync(CAPABILITIES_DIR)
    .filter(dir => fs.statSync(path.join(CAPABILITIES_DIR, dir)).isDirectory())
    .filter(dir => !dir.startsWith('.'));
}

function analyzeCapability(capId) {
  const capPath = path.join(CAPABILITIES_DIR, capId);
  const definitionPath = path.join(capPath, 'definition', 'capability.yaml');
  const implementationPath = path.join(capPath, 'implementation');
  const hasDefinition = fs.existsSync(definitionPath);
  const hasImplementation = fs.existsSync(implementationPath);
  
  let definitionContent = '';
  if (hasDefinition) {
    definitionContent = fs.readFileSync(definitionPath, 'utf8');
  }
  
  const archetypeList = [];
  
  if (definitionContent.includes('domain') || definitionContent.includes('business') || definitionContent.includes('entity')) {
    archetypeList.push(archetypes.DOMAIN_CAPABILITY);
  }
  
  if (hasImplementation && fs.existsSync(path.join(implementationPath, 'commands'))) {
    archetypeList.push(archetypes.EXECUTION_INTENSIVE);
  }
  
  if (fs.existsSync(path.join(capPath, 'evidence')) || definitionContent.includes('evidence') || definitionContent.includes('audit')) {
    archetypeList.push(archetypes.EVIDENCE_INTENSIVE);
  }
  
  if (definitionContent.includes('human') || definitionContent.includes('approval') || definitionContent.includes('decision')) {
    archetypeList.push(archetypes.HUMAN_APPROVAL_INTENSIVE);
  }
  
  if (definitionContent.includes('agent') || definitionContent.includes('AI') || definitionContent.includes('assistant')) {
    archetypeList.push(archetypes.AGENT_ASSISTED);
  }
  
  if (definitionContent.includes('external') || definitionContent.includes('integration') || definitionContent.includes('API')) {
    archetypeList.push(archetypes.EXTERNAL_SYSTEM_DEPENDENT);
  }
  
  if (archetypeList.length === 0) {
    archetypeList.push('Unclassified');
  }
  
  return {
    id: capId,
    hasDefinition,
    hasImplementation,
    archetypes: archetypeList
  };
}

function main() {
  const capabilities = getCapabilityDirectories();
  const results = [];
  
  console.log(`Analyzing ${capabilities.length} capabilities...\n`);
  
  capabilities.forEach(capId => {
    const analysis = analyzeCapability(capId);
    results.push(analysis);
    console.log(`- ${capId}: ${analysis.archetypes.join(', ')}`);
  });
  
  console.log('\n=== Archetype Distribution ===');
  const distribution = {};
  Object.values(archetypes).forEach(arch => distribution[arch] = 0);
  
  results.forEach(r => {
    r.archetypes.forEach(arch => {
      if (distribution[arch] !== undefined) distribution[arch]++;
    });
  });
  
  Object.entries(distribution).forEach(([arch, count]) => {
    console.log(`${arch}: ${count} capabilities`);
  });
  
  const outputPath = path.join(__dirname, 'archetype-analysis-results.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\nResults saved to ${outputPath}`);
}

main();