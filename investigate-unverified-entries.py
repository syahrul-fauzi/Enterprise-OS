#!/usr/bin/env python3
import json
from pathlib import Path

REGISTRY_PATH = Path("/home/ios-id/eos/.eos-state/war-room/shipped-slices.json")
EVIDENCE_DIR = Path("/home/ios-id/eos/.eos-state/evidence")

def load_json(path):
    with open(path, 'r') as f:
        return json.load(f)

def main():
    registry = load_json(REGISTRY_PATH)
    shipped_slices = registry.get('shipped_slices', [])
    
    print("=== UNVERIFIED ENTRIES INVESTIGATION ===")
    print()
    
    unverified = []
    
    for entry in shipped_slices:
        work_id = entry['id']
        evidence_path = EVIDENCE_DIR / f"{work_id}_evidence.json"
        
        if not evidence_path.exists():
            unverified.append({
                'work_id': work_id,
                'reason': 'evidence_file_missing'
            })
        else:
            evidence = load_json(evidence_path)
            if evidence.get('status') != 'SHIPPED' or evidence.get('test_result') != 'PASS':
                unverified.append({
                    'work_id': work_id,
                    'status': evidence.get('status'),
                    'test_result': evidence.get('test_result'),
                    'reason': 'evidence_invalid'
                })
    
    print(f"Total unverified entries: {len(unverified)}")
    print()
    
    for item in unverified[:20]:
        print(f"- {item['work_id']}: {item.get('reason', 'unknown')}")
        if 'status' in item:
            print(f"    status={item['status']}, test_result={item['test_result']}")

if __name__ == "__main__":
    main()