#!/usr/bin/env python3
import json
import os
from pathlib import Path
from datetime import datetime

WORK_ITEMS_DIR = Path("/home/ios-id/eos/.eos-state/work-items")
EVIDENCE_DIR = Path("/home/ios-id/eos/.eos-state/evidence")
SHIPPED_REGISTRY_PATH = Path("/home/ios-id/eos/.eos-state/war-room/shipped-slices.json")
OUTPUT_DIR = Path("/home/ios-id/eos/.eos-state/war-room")

SCOPE_WORK_IDS = [f"LH-CASE-{i}" for i in range(540, 592)]

def load_shipped_registry():
    with open(SHIPPED_REGISTRY_PATH, 'r') as f:
        data = json.load(f)
    return set(item['id'] for item in data.get('shipped_slices', []))

def get_contract_status(work_id):
    contract_path = WORK_ITEMS_DIR / f"{work_id}_contract.json"
    if contract_path.exists():
        with open(contract_path, 'r') as f:
            contract = json.load(f)
        return {
            "exists": True,
            "status": contract.get('status', 'UNKNOWN'),
            "has_requirements": 'requirements' in contract,
            "has_acceptance_criteria": 'acceptance_criteria' in contract
        }
    return {"exists": False}

def get_evidence_info(work_id):
    evidence_path = EVIDENCE_DIR / f"{work_id}_evidence.json"
    if evidence_path.exists():
        with open(evidence_path, 'r') as f:
            evidence = json.load(f)
        test_results = evidence.get('test_results', [])
        all_pass = all(result.get('status') == 'PASS' for result in test_results)
        return {
            "exists": True,
            "test_status": "PASS" if all_pass else "FAIL",
            "test_count": len(test_results),
            "execution_timestamp": evidence.get('execution_timestamp'),
            "reuse_percentage": evidence.get('reuse_percentage', 0)
        }
    return {"exists": False}

def calculate_confidence_score(contract_status, evidence_info, in_registry):
    score = 0
    max_score = 100
    
    if contract_status.get('exists'):
        score += 30
        if contract_status.get('has_requirements'):
            score += 10
        if contract_status.get('has_acceptance_criteria'):
            score += 10
    
    if evidence_info.get('exists'):
        score += 30
        if evidence_info.get('test_status') == 'PASS':
            score += 10
        score += min(evidence_info.get('reuse_percentage', 0) // 10, 10)
    
    if in_registry:
        score += 10
    
    return min(score, max_score)

def classify_eligibility(confidence_score):
    if confidence_score >= 90:
        return "FULLY_ELIGIBLE"
    elif confidence_score >= 70:
        return "PARTIALLY_ELIGIBLE"
    else:
        return "NOT_ELIGIBLE"

def process_work_items():
    shipped_registry = load_shipped_registry()
    results = []
    
    for work_id in SCOPE_WORK_IDS:
        contract_status = get_contract_status(work_id)
        evidence_info = get_evidence_info(work_id)
        in_registry = work_id in shipped_registry
        confidence_score = calculate_confidence_score(contract_status, evidence_info, in_registry)
        eligibility = classify_eligibility(confidence_score)
        
        result = {
            "work_id": work_id,
            "contract_status": contract_status,
            "evidence_info": evidence_info,
            "in_registry": in_registry,
            "confidence_score": confidence_score,
            "registry_eligibility": eligibility,
            "verification_timestamp": datetime.utcnow().isoformat() + "Z"
        }
        results.append(result)
    
    return results

def generate_report(results):
    fully_eligible = [r for r in results if r['registry_eligibility'] == 'FULLY_ELIGIBLE']
    partially_eligible = [r for r in results if r['registry_eligibility'] == 'PARTIALLY_ELIGIBLE']
    not_eligible = [r for r in results if r['registry_eligibility'] == 'NOT_ELIGIBLE']
    
    report = {
        "verification_summary": {
            "total_work_items": len(results),
            "fully_eligible_count": len(fully_eligible),
            "partially_eligible_count": len(partially_eligible),
            "not_eligible_count": len(not_eligible),
            "average_confidence_score": sum(r['confidence_score'] for r in results) / len(results),
            "verification_timestamp": datetime.utcnow().isoformat() + "Z"
        },
        "fully_eligible_work_ids": [r['work_id'] for r in fully_eligible],
        "partially_eligible_work_ids": [r['work_id'] for r in partially_eligible],
        "not_eligible_work_ids": [r['work_id'] for r in not_eligible],
        "detailed_results": results
    }
    
    return report

def main():
    print("Starting Evidence Engine Verification...")
    results = process_work_items()
    report = generate_report(results)
    
    output_path = OUTPUT_DIR / "evidence-verification-report.json"
    with open(output_path, 'w') as f:
        json.dump(report, f, indent=2)
    
    print(f"Verification complete. Report saved to {output_path}")
    print(f"Total Work Items: {report['verification_summary']['total_work_items']}")
    print(f"Fully Eligible: {report['verification_summary']['fully_eligible_count']}")
    print(f"Partially Eligible: {report['verification_summary']['partially_eligible_count']}")
    print(f"Not Eligible: {report['verification_summary']['not_eligible_count']}")
    print(f"Average Confidence Score: {report['verification_summary']['average_confidence_score']:.2f}")

if __name__ == "__main__":
    main()