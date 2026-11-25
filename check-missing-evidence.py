#!/usr/bin/env python3
import json
from pathlib import Path

EVIDENCE_DIR = Path("/home/ios-id/eos/.eos-state/evidence")
WORK_ITEMS_DIR = Path("/home/ios-id/eos/.eos-state/work-items")

def main():
    missing = []
    
    for case_num in range(1, 584):
        work_id = f"LH-CASE-{case_num:03d}"
        evidence_path = EVIDENCE_DIR / f"{work_id}_evidence.json"
        contract_path = WORK_ITEMS_DIR / f"{work_id}_contract.json"
        
        if contract_path.exists() and not evidence_path.exists():
            missing.append(work_id)
    
    print(f"Total missing evidence files: {len(missing)}")
    if missing:
        print("Missing work IDs:")
        for work_id in missing:
            print(f"  - {work_id}")

if __name__ == "__main__":
    main()