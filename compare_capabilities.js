const fs = require('fs');

// Daftar semua direktori capability yang ditemukan di workspace/capabilities/
const allDirectories = [
  'agent-orchestration',
  'api-platform',
  'atomic-composition',
  'budget-engine',
  'business-os',
  'commerce-product',
  'communication',
  'connector-ecosystem',
  'consultation',
  'evidence-registry',
  'full-platform-integration',
  'genesis',
  'governance-evidence',
  'governance-read-model',
  'identity',
  'investment-compliance',
  'iot-container-tracking',
  'knowledge-graph',
  'legal-case',
  'legal-community',
  'legal-document',
  'observability',
  'persistent-companion',
  'product-delivery',
  'products',
  'reasoning',
  'requirement-management',
  'requirements-registry',
  'requirements-traceability-matrix',
  'retail-inventory',
  'security-hardening',
  'service-directory',
  'services-id',
  'shared',
  'smace',
  'trust-framework',
  'work-core',
  'work-inspection',
  'workflow-engine'
];

// Baca laporan registry
const registryReport = JSON.parse(fs.readFileSync('/home/ios-id/eos/workspace/foundation/evidence/registry/capability-registry-report.json', 'utf8'));

// Daftar capability yang terdaftar di registry
const registeredCapabilities = registryReport.capabilities.map(cap => cap.id);

// Capability yang tidak terdaftar di registry
const notInRegistry = allDirectories.filter(dir => !registeredCapabilities.includes(dir));

console.log('Total direktori capability:', allDirectories.length);
console.log('Capability terdaftar di registry:', registeredCapabilities.length);
console.log('Capability tidak terdaftar di registry:', notInRegistry.length);
console.log('\nCapability tidak terdaftar di registry:');
notInRegistry.forEach(cap => console.log('-', cap));

// Periksa mana yang memiliki manifest
console.log('\nMemeriksa file capability.yaml untuk capability tidak terdaftar:');
notInRegistry.forEach(cap => {
  const manifestPath = `/home/ios-id/eos/workspace/capabilities/${cap}/definition/capability.yaml`;
  const hasManifest = fs.existsSync(manifestPath);
  console.log(`- ${cap}: ${hasManifest ? '✅ memiliki manifest' : '❌ tidak memiliki manifest'}`);
});