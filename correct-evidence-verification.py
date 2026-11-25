#!/usr/bin/env python3
import json
from pathlib import Path

EVIDENCE_DIR = Path("/home/ios-id/eos/.eos-state/evidence")
WORK_ITEMS_DIR = Path("/home/ios-id/eos/.eos-state/work-items")
SHIPPED_REGISTRY_PATH = Path("/home/ios-id/eos/.eos-state/war-room/shipped-slices.json")

def load_registered_ids():
    if SHIPPED_REGISTRY_PATH.exists():
        with open(SHIPPED_REGISTRY_PATH, 'r') as f:
            registry = json.load(f)
        return {item['id'] for item in registry.get('shipped_slices', [])}
    return set()

def verify_work_item(work_id):
    contract_path = WORK_ITEMS_DIR / f"{work_id}_contract.json"
    evidence_path = EVIDENCE_DIR / f"{work_id}_evidence.json"
    
    contract_exists = contract_path.exists()
    evidence_exists = evidence_path.exists()
    
    status = "INELIGIBLE"
    test_result = None
    reuse_percentage = 0
    
    if contract_exists and evidence_exists:
        with open(evidence_path, 'r') as f:
            evidence = json.load(f)
        test_result = evidence.get('test_result')
        reuse_percentage = evidence.get('reuse_percentage', 0)
        evidence_status = evidence.get('status')
        
        if evidence_status == 'SHIPPED' and test_result == 'PASS':
            status = "FULLY_ELIGIBLE"
    
    return {
        "work_id": work_id,
        "contract_exists": contract_exists,
        "evidence_exists": evidence_exists,
        "test_result": test_result,
        "reuse_percentage": reuse_percentage,
        "status": status
    }

def main():
    registered_ids = load_registered_ids()
    all_work_ids = [f.stem.replace("_contract", "") for f in WORK_ITEMS_DIR.glob("*_contract.json")]
    
    pending_work_ids = [wid for wid in all_work_ids if wid not in registered_ids]
    
    results = []
    for work_id in pending_work_ids:
        result = verify_work_item(work_id)
        results.append(result)
    
    fully_eligible = [r for r in results if r['status'] == 'FULLY_ELIGIBLE']
    ineligible = [r for r in results if r['status'] == 'INELIGIBLE']
    
    print("=== CORRECTED BATCH EVIDENCE VERIFICATION RESULTS ===")
    print(f"Total pending work items: {len(pending_work_ids)}")
    print(f"FULLY_ELIGIBLE (SHIPPED + PASS): {len(fully_eligible)}")
    print(f"INELIGIBLE: {len(ineligible)}")
    print()
    
    if fully_eligible:
        print("Sample FULLY_ELIGIBLE items:")
        for r in fully_eligible[:10]:
            print(f"  - {r['work_id']}: test_result={r['test_result']}, reuse={r['reuse_percentage']}%")
    
    print()
    print(f"Total items eligible for immediate registration: {len(fully_eligible)}")

if __name__ == "__main__":
    main()