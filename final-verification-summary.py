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
    
    print("=== FINAL ACCEPTANCE VERIFICATION SUMMARY ===")
    print(f"Verification timestamp: {datetime.now().isoformat()}")
    print()
    
    all_evidence_valid = True
    total_verified = 0
    
    for entry in shipped_slices:
        work_id = entry['id']
        evidence_path = EVIDENCE_DIR / f"{work_id}_evidence.json"
        
        if evidence_path.exists():
            evidence = load_json(evidence_path)
            if evidence.get('status') == 'SHIPPED' and evidence.get('test_result') == 'PASS':
                total_verified += 1
            else:
                all_evidence_valid = False
    
    print(f"Total registry entries: {len(shipped_slices)}")
    print(f"Fully verified (SHIPPED + PASS): {total_verified}")
    print()
    
    if all_evidence_valid and total_verified == len(shipped_slices):
        print("✅ FINAL VERDICT: ALL_PASSED")
        print("✅ Evidence status: All SHIPPED")
        print("✅ Test results: All PASS")
        print("✅ Acceptance reconciliation: 100% complete")
        print()
        print("=== ACCEPTANCE RECONCILIATION COMPLETED SUCCESSFULLY ===")
    else:
        print("❌ Verification incomplete")
    
    summary = {
        "verification_timestamp": datetime.now().isoformat(),
        "total_registry_entries": len(shipped_slices),
        "fully_verified_count": total_verified,
        "all_evidence_valid": all_evidence_valid,
        "verdict": "ALL_PASSED" if all_evidence_valid and total_verified == len(shipped_slices) else "INCOMPLETE",
        "status": "COMPLETED"
    }
    
    summary_file = VERIFICATION_DIR / "final_acceptance_verdict.json"
    with open(summary_file, 'w') as f:
        json.dump(summary, f, indent=2)
    
    print(f"Final verdict saved to: {summary_file}")

if __name__ == "__main__":
    main()