#!/usr/bin/env python3
import json
from pathlib import Path

REGISTRY_PATH = Path("/home/ios-id/eos/.eos-state/war-room/shipped-slices.json")
WORK_ITEMS_DIR = Path("/home/ios-id/eos/.eos-state/work-items")

def load_json(path):
    with open(path, 'r') as f:
        return json.load(f)

def main():
    registry = load_json(REGISTRY_PATH)
    shipped_slices = registry.get('shipped_slices', [])
    
    print("=== CORRECT CONTRACT VERIFICATION ===")
    print(f"Total registry entries: {len(shipped_slices)}")
    print()
    
    all_verified = True
    invalid_count = 0
    
    for entry in shipped_slices:
        work_id = entry['id']
        contract_path = WORK_ITEMS_DIR / f"{work_id}_contract.json"
        
        if not contract_path.exists():
            print(f"❌ Missing contract: {work_id}")
            invalid_count += 1
            all_verified = False
    
    print()
    print(f"Invalid entries: {invalid_count}")
    print(f"All verified: {all_verified}")
    
    if all_verified:
        print("✅ ALL CONTRACTS FOUND")

if __name__ == "__main__":
    main()