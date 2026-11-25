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
    
    print("=== EOS VERIFICATION AGENT — INDEPENDENT AUDIT ===")
    print(f"Verification timestamp: {datetime.now().isoformat()}")
    print(f"Total items to verify: {len(shipped_slices)}")
    print()
    
    all_passed = True
    total_passed = 0
    total_failed = 0
    failed_items = []
    
    for entry in shipped_slices:
        work_id = entry['id']
        evidence_path = EVIDENCE_DIR / f"{work_id}_evidence.json"
        contract_path = WORK_ITEMS_DIR / f"{work_id}_contract.json"
        
        checks = {
            'evidence_exists': evidence_path.exists(),
            'contract_exists': contract_path.exists(),
            'evidence_status_shipped': False,
            'test_result_pass': False,
            'evidence_has_required_fields': False,
            'contract_has_required_fields': False
        }
        
        if checks['evidence_exists']:
            evidence = load_json(evidence_path)
            checks['evidence_status_shipped'] = evidence.get('status') == 'SHIPPED'
            checks['test_result_pass'] = evidence.get('test_result') == 'PASS'
            checks['evidence_has_required_fields'] = all(k in evidence for k in ['work_id', 'evidence_collected_at', 'status', 'test_result'])
        
        if checks['contract_exists']:
            contract = load_json(contract_path)
            checks['contract_has_required_fields'] = all(k in contract for k in ['id', 'title'])
        
        item_passed = all(checks.values())
        
        if item_passed:
            total_passed += 1
        else:
            total_failed += 1
            all_passed = False
            failed_items.append({
                'work_id': work_id,
                'checks': checks
            })
        
        verification_result = {
            'work_id': work_id,
            'verified_at': datetime.now().isoformat(),
            'acceptance_criteria': checks,
            'all_passed': item_passed,
            'evidence_path': str(evidence_path),
            'contract_path': str(contract_path)
        }
        
        verification_file = VERIFICATION_DIR / f"{work_id}_verification.json"
        with open(verification_file, 'w') as f:
            json.dump(verification_result, f, indent=2)
    
    summary = {
        'verification_timestamp': datetime.now().isoformat(),
        'total_items': len(shipped_slices),
        'total_passed': total_passed,
        'total_failed': total_failed,
        'all_passed': all_passed,
        'failed_items_count': len(failed_items),
        'verification_verdict': 'ALL_PASSED' if all_passed else 'FAILED'
    }
    
    summary_file = VERIFICATION_DIR / "acceptance_verification_summary.json"
    with open(summary_file, 'w') as f:
        json.dump(summary, f, indent=2)
    
    print(f"Total passed: {total_passed}")
    print(f"Total failed: {total_failed}")
    print()
    
    if all_passed:
        print("✅ VERDICT: ALL_PASSED")
        print("✅ Independent verification confirms all acceptance criteria met")
    else:
        print("❌ VERDICT: FAILED")
        for item in failed_items:
            print(f"  - {item['work_id']}: {item['checks']}")
    
    print()
    print(f"Verification summary saved to: {summary_file}")

if __name__ == "__main__":
    main()