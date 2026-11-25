#!/usr/bin/env python3
import json
from pathlib import Path

registry_path = Path("/home/ios-id/eos/.eos-state/war-room/shipped-slices.json")
work_dir = Path("/home/ios-id/eos/.eos-state/work-items")

with open(registry_path, 'r') as f:
    registry = json.load(f)

registry_ids = sorted([item['id'] for item in registry['shipped_slices']])
work_ids = sorted([f.stem.replace('_contract', '') for f in work_dir.glob('*_contract.json')])

print(f"Registry entries count: {len(registry_ids)}")
print(f"Work items count: {len(work_ids)}")
print()

registry_set = set(registry_ids)
work_set = set(work_ids)

print("In registry but not work items:", registry_set - work_set)
print("In work items but not registry:", work_set - registry_set)
print()

if work_set - registry_set:
    missing = list(work_set - registry_set)[0]
    print(f"Checking missing item: {missing}")
    contract_path = work_dir / f"{missing}_contract.json"
    evidence_path = Path("/home/ios-id/eos/.eos-state/evidence") / f"{missing}_evidence.json"
    print(f"Contract exists: {contract_path.exists()}")
    print(f"Evidence exists: {evidence_path.exists()}")