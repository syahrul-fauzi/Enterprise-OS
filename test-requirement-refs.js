const fs = require('fs');
const path = require('path');

const absolutePath = '/home/ios-id/eos/workspace/examples/vertical-slice/REQ-0001/eir-output/REQ-0001.eir.json';
const raw = fs.readFileSync(absolutePath, 'utf8').trim();
const parsed = JSON.parse(raw);

console.log('Parsed EIR:', JSON.stringify(parsed, null, 2));

const collector = { requirementIds: new Set() };

function extractDecisionIdsFromJson(value, collector) {
  if (value === null || value === undefined) return;
  if (typeof value === 'object') {
    const rec = value;
    if (typeof rec.requirement_id === 'string' && rec.requirement_id.length > 0) {
      collector.requirementIds.add(rec.requirement_id);
    }
    if (typeof rec.requirementId === 'string' && rec.requirementId.length > 0) {
      collector.requirementIds.add(rec.requirementId);
    }
    if (typeof rec.requirementRef === 'string' && rec.requirementRef.length > 0) {
      collector.requirementIds.add(rec.requirementRef);
    }
    if (Array.isArray(rec.requirementRefs)) {
      for (const ref of rec.requirementRefs) {
        if (typeof ref === 'string' && ref.length > 0) {
          collector.requirementIds.add(ref);
        }
      }
    }
    if (Array.isArray(value)) {
      for (const entry of value) {
        extractDecisionIdsFromJson(entry, collector);
      }
    } else {
      for (const child of Object.values(rec)) {
        extractDecisionIdsFromJson(child, collector);
      }
    }
  }
}

extractDecisionIdsFromJson(parsed, collector);
console.log('Extracted requirementIds:', [...collector.requirementIds]);