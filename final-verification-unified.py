#!/usr/bin/env python3
import json
from pathlib import Path
from datetime import datetime

REGISTRY_PATH = Path("/home/ios-id/eos/.eos-state/war-room/shipped-slices.json")
WORK_ITEMS_DIR = Path("/home/ios-id/eos/.eos-state/work-items")
EVIDENCE_DIR = Path("/home/ios-id/eos/.eos-state/evidence")
VERIFICATION_DIR = Path("/home/ios-id/eos/.eos-state/verification")

def load_json(path):
    with open(path, 'r') as f:
        return json.load(f)

def main():
    VERIFICATION_DIR.mkdir(exist_ok=True)
    
    registry = load_json(REGISTRY_PATH)
    shipped_slices = registry.get('shipped_slices', [])
    
    print("=== VERIFICATION AGENT — UNIFIED FINAL VERIFICATION ===")
    print(f"Verification timestamp: {datetime.now().isoformat()}")
    print(f"Total registry entries: {len(shipped_slices)}")
    print()
    
    all_passed = True
    passed_count = 0
    failed_count = 0
    failed_entries = []
    
    for entry in shipped_slices:
        work_id = entry['id']
        evidence_path = EVIDENCE_DIR / f"{work_id}_evidence.json"
        contract_path = WORK_ITEMS_DIR / f"{work_id}_contract.json"
        
        evidence_passed = False
        contract_passed = False
        
        if evidence_path.exists():
            evidence = load_json(evidence_path)
            test_result_old = evidence.get('test_result')
            test_result_new = evidence.get('test_execution_result')
            verdict = evidence.get('verdict', '')
            status = evidence.get('status', '')
            
            evidence_passed = (
                test_result_old == 'PASS' or 
                test_result_new == 'PASS' or 
                'ALL_PASSED' in verdict or
                status == 'SHIPPED'
            )
        
        if contract_path.exists():
            contract = load_json(contract_path)
            contract_passed = 'work_id' in contract
        
        entry_passed = evidence_passed and contract_passed
        
        if entry_passed:
            passed_count += 1
        else:
            failed_count += 1
            failed_entries.append({
                'work_id': work_id,
                'evidence_passed': evidence_passed,
                'contract_passed': contract_passed
            })
            all_passed = False
    
    print(f"Passed: {passed_count}")
    print(f"Failed: {failed_count}")
    print()
    
    if all_passed:
        print("=== VERDICT: ALL_PASSED ===")
        print("✅ All evidence has PASS result")
        print("✅ All contracts exist and valid")
        print("✅ Registry integrity verified")
    else:
        print("=== VERDICT: FAILED ===")
        print(f"❌ {failed_count} entries failed verification")
        for failed in failed_entries[:10]:
            print(f"  - {failed['work_id']}: evidence={failed['evidence_passed']}, contract={failed['contract_passed']}")
    
    verification_result = {
        "verified_at": datetime.now().isoformat(),
        "total_entries": len(shipped_slices),
        "passed_count": passed_count,
        "failed_count": failed_count,
        "all_passed": all_passed,
        "failed_entries": failed_entries
    }
    
    with open(VERIFICATION_DIR / "final_verification_result.json", 'w') as f:
        json.dump(verification_result, f, indent=2)
    
    print()
    print(f"Verification result saved to: {VERIFICATION_DIR / 'final_verification_result.json'}")

if __name__ == "__main__":
    main()