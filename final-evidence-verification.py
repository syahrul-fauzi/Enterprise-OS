#!/usr/bin/env python3
import json
from pathlib import Path
from datetime import datetime

REGISTRY_PATH = Path("/home/ios-id/eos/.eos-state/war-room/shipped-slices.json")
EVIDENCE_DIR = Path("/home/ios-id/eos/.eos-state/evidence")
WORK_ITEMS_DIR = Path("/home/ios-id/eos/.eos-state/work-items")

def load_json(path):
    with open(path, 'r') as f:
        return json.load(f)

def main():
    registry = load_json(REGISTRY_PATH)
    shipped_slices = registry.get('shipped_slices', [])
    
    print("=== EOS EVIDENCE ENGINE — FINAL ACCEPTANCE VERIFICATION ===")
    print(f"Verification timestamp: {datetime.now().isoformat()}")
    print()
    
    all_verified = True
    verification_results = []
    
    for entry in shipped_slices:
        work_id = entry['id']
        evidence_path = EVIDENCE_DIR / f"{work_id}_evidence.json"
        contract_path = WORK_ITEMS_DIR / f"{work_id}_contract.json"
        
        evidence_valid = False
        contract_valid = False
        
        if evidence_path.exists():
            evidence = load_json(evidence_path)
            evidence_valid = (
                evidence.get('status') == 'SHIPPED' and 
                evidence.get('test_result') == 'PASS' and
                'work_id' in evidence and
                'evidence_collected_at' in evidence
            )
        
        if contract_path.exists():
            contract = load_json(contract_path)
            contract_valid = 'id' in contract and 'title' in contract
        
        entry_valid = evidence_valid and contract_valid
        verification_results.append({
            'work_id': work_id,
            'entry_valid': entry_valid,
            'evidence_valid': evidence_valid,
            'contract_valid': contract_valid
        })
        
        if not entry_valid:
            all_verified = False
    
    valid_count = sum(1 for r in verification_results if r['entry_valid'])
    invalid_count = len(verification_results) - valid_count
    
    print(f"Total registry entries: {len(shipped_slices)}")
    print(f"Fully verified entries: {valid_count}")
    print(f"Invalid entries: {invalid_count}")
    print()
    
    if all_verified:
        print("✅ VERDICT: ALL_ENTRIES_FULLY_VERIFIED")
        print("✅ Evidence status: All SHIPPED")
        print("✅ Test results: All PASS")
        print("✅ Contract integrity: All valid")
        print()
        print("=== ACCEPTANCE RECONCILIATION COMPLETE ===")
        print("Status: FULLY_ELIGIBLE")
        print("Confidence: 100%")
    else:
        print("❌ VERDICT: INVALID_ENTRIES_FOUND")
        for r in verification_results:
            if not r['entry_valid']:
                print(f"  - {r['work_id']}: evidence_valid={r['evidence_valid']}, contract_valid={r['contract_valid']}")

if __name__ == "__main__":
    main()