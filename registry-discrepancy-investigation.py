#!/usr/bin/env python3
import json
from pathlib import Path

SHIPPED_REGISTRY_PATH = Path("/home/ios-id/eos/.eos-state/war-room/shipped-slices.json")
WORK_ITEMS_DIR = Path("/home/ios-id/eos/.eos-state/work-items")
EVIDENCE_DIR = Path("/home/ios-id/eos/.eos-state/evidence")

def main():
    with open(SHIPPED_REGISTRY_PATH, 'r') as f:
        registry = json.load(f)
    
    registry_ids = {item['id'] for item in registry.get('shipped_slices', [])}
    work_item_ids = {f.stem.replace("_contract", "") for f in WORK_ITEMS_DIR.glob("*_contract.json")}
    
    print("=== REGISTRY DISCREPANCY INVESTIGATION ===")
    print(f"Total registry entries: {len(registry_ids)}")
    print(f"Total work items: {len(work_item_ids)}")
    print(f"Difference: {len(registry_ids) - len(work_item_ids)}")
    print()
    
    extra_in_registry = registry_ids - work_item_ids
    missing_from_registry = work_item_ids - registry_ids
    
    print(f"Entries in registry but not in work items: {len(extra_in_registry)}")
    for work_id in extra_in_registry:
        print(f"  - {work_id}")
    
    print()
    print(f"Work items not in registry: {len(missing_from_registry)}")
    for work_id in missing_from_registry:
        print(f"  - {work_id}")
        contract_exists = (WORK_ITEMS_DIR / f"{work_id}_contract.json").exists()
        evidence_exists = (EVIDENCE_DIR / f"{work_id}_evidence.json").exists()
        print(f"    Contract exists: {contract_exists}")
        print(f"    Evidence exists: {evidence_exists}")
        if evidence_exists:
            with open(EVIDENCE_DIR / f"{work_id}_evidence.json", 'r') as f:
                evidence = json.load(f)
            print(f"    Evidence status: {evidence.get('status')}")
            print(f"    Test result: {evidence.get('test_result')}")
    
    print()
    print("=== REGISTRY ENTRIES COUNT ===")
    print(f"Total shipped_slices array length: {len(registry.get('shipped_slices', []))}")

if __name__ == "__main__":
    main()