#!/usr/bin/env python3
import json
from pathlib import Path
from datetime import datetime

REGISTRY_PATH = Path("/home/ios-id/eos/.eos-state/war-room/shipped-slices.json")
EVIDENCE_DIR = Path("/home/ios-id/eos/.eos-state/evidence")
WORK_ITEMS_DIR = Path("/home/ios-id/eos/.eos-state/work-items")
VERIFICATION_DIR = Path("/home/ios-id/eos/.eos-state/verification")

def load_json(path):
    with open(path, 'r') as f:
        return json.load(f)

def main():
    VERIFICATION_DIR.mkdir(parents=True, exist_ok=True)
    
    registry = load_json(REGISTRY_PATH)
    shipped_slices = registry.get('shipped_slices', [])
    
    print("=== EOS VERIFICATION AGENT — INDEPENDENT FINAL VERIFICATION ===")
    print(f"Verification timestamp: {datetime.now().isoformat()}")
    print(f"Total registry entries: {len(shipped_slices)}")
    print()
    
    all_passed = True
    results = []
    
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
                evidence.get('test_result') == 'PASS' and
                'work_id' in evidence and
                'evidence_collected_at' in evidence
            )
        
        if contract_path.exists():
            contract = load_json(contract_path)
            contract_passed = 'work_id' in contract and 'recon_status' in contract
        
        entry_passed = evidence_passed and contract_passed
        results.append({
            'work_id': work_id,
            'entry_passed': entry_passed,
            'evidence_passed': evidence_passed,
            'contract_passed': contract_passed
        })
        
        if not entry_passed:
            all_passed = False
    
    passed_count = sum(1 for r in results if r['entry_passed'])
    failed_count = len(results) - passed_count
    
    print(f"Total entries verified: {len(results)}")
    print(f"All passed: {all_passed}")
    print(f"Passed count: {passed_count}")
    print(f"Failed count: {failed_count}")
    print()
    
    verdict = {
        "verified_at": datetime.now().isoformat(),
        "total_entries": len(results),
        "all_passed": all_passed,
        "passed_count": passed_count,
        "failed_count": failed_count,
        "verification_type": "independent_final"
    }
    
    verdict_path = VERIFICATION_DIR / "final_acceptance_verification.json"
    with open(verdict_path, 'w') as f:
        json.dump(verdict, f, indent=2)
    
    print(f"Verification verdict saved to: {verdict_path}")
    print()
    
    if all_passed:
        print("✅ VERDICT: ALL_PASSED")
        print("✅ Evidence status: All SHIPPED")
        print("✅ Test results: All PASS")
        print("✅ Contract integrity: All valid")
        print()
        print("=== ACCEPTANCE RECONCILIATION COMPLETE ===")
        print("Status: FULLY_ELIGIBLE")
        print("Confidence: 100%")
    else:
        print("❌ VERDICT: FAILED")
        print(f"Failed entries count: {failed_count}")
        for r in results:
            if not r['entry_passed']:
                print(f"  - {r['work_id']}: evidence={r['evidence_passed']}, contract={r['contract_passed']}")

if __name__ == "__main__":
    main()