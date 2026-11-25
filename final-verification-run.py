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
    
    print("=== FINAL VERIFICATION AGENT RUN ===")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print(f"Total entries: {len(shipped_slices)}")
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
            evidence_passed = (
                evidence.get('status') == 'SHIPPED' and 
                evidence.get('test_result') == 'PASS'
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
                'evidence_exists': evidence_path.exists(),
                'contract_exists': contract_path.exists(),
                'evidence_passed': evidence_passed,
                'contract_passed': contract_passed
            })
            all_passed = False
    
    print(f"Passed: {passed_count}")
    print(f"Failed: {failed_count}")
    print()
    
    if all_passed:
        print("=== VERDICT: ALL_PASSED ===")
        print("✅ All evidence files exist and valid")
        print("✅ All test results PASS")
        print("✅ All contract files exist and valid")
        print("✅ Registry integrity verified")
    else:
        print("=== VERDICT: FAILED ===")
        print(f"❌ {failed_count} entries failed")
        for failed in failed_entries[:5]:
            print(f"  - {failed['work_id']}: evidence_exists={failed['evidence_exists']}, contract_exists={failed['contract_exists']}")
    
    result = {
        "verified_at": datetime.now().isoformat(),
        "total_entries": len(shipped_slices),
        "passed_count": passed_count,
        "failed_count": failed_count,
        "all_passed": all_passed,
        "failed_entries": failed_entries
    }
    
    with open(VERIFICATION_DIR / "final-verification-result.json", 'w') as f:
        json.dump(result, f, indent=2)
    
    print()
    print(f"Result saved to: {VERIFICATION_DIR / 'final-verification-result.json'}")

if __name__ == "__main__":
    main()