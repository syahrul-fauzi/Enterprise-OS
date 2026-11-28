const { EvidenceRegistryRepositoryFileSystem } = require('./workspace/capabilities/evidence-registry/implementation/repository/index.js');

const records = EvidenceRegistryRepositoryFileSystem.list();
console.log('Total records:', records.length);

const req0001Records = records.filter(record => record.requirementRefs.includes('REQ-0001'));
console.log('Records with REQ-0001:', req0001Records.length);

req0001Records.forEach(record => {
  console.log(`- ${record.path} (requirementRefs: ${record.requirementRefs.join(', ')})`);
});