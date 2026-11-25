#!/usr/bin/env python3
import json
from pathlib import Path

WORK_ITEMS_DIR = Path("/home/ios-id/eos/.eos-state/work-items")
EVIDENCE_DIR = Path("/home/ios-id/eos/.eos-state/evidence")
SHIPPED_REGISTRY_PATH = Path("/home/ios-id/eos/.eos-state/war-room/shipped-slices.json")

def load_shipped_registry():
    with open(SHIPPED_REGISTRY_PATH, 'r') as f:
        data = json.load(f)
        registry = {}
        for entry in data.get("shipped_slices", []):
            registry[entry["id"]] = entry
        return registry

def get_contract_status(work_id):
    contract_path = WORK_ITEMS_DIR / f"{work_id}_contract.json"
    if not contract_path.exists():
        return "MISSING"
    with open(contract_path, 'r') as f:
        contract = json.load(f)
    return contract.get("status", "UNKNOWN")

def get_evidence_info(work_id):
    evidence_path = EVIDENCE_DIR / f"{work_id}_evidence.json"
    if not evidence_path.exists():
        return {"exists": False, "status": None, "test_result": None}
    with open(evidence_path, 'r') as f:
        evidence = json.load(f)
    return {
        "exists": True,
        "status": evidence.get("status"),
        "test_result": evidence.get("test_result")
    }

def classify_work(work_id, shipped_registry):
    if work_id == "LH-CASE-592":
        return "DUPLICATE_OR_SUPERSEDED"
    
    contract_status = get_contract_status(work_id)
    evidence_info = get_evidence_info(work_id)
    in_registry = work_id in shipped_registry
    
    if not evidence_info["exists"]:
        if contract_status == "READY":
            return "READY_NOT_EXECUTED"
        else:
            return "INSUFFICIENT_EVIDENCE"
    
    if evidence_info["test_result"] != "PASS":
        return "EXECUTED_NOT_ACCEPTED"
    
    if in_registry:
        return "SHIPPED_REGISTERED"
    else:
        return "SHIPPED_UNREGISTERED"

def main():
    shipped_registry = load_shipped_registry()
    
    scope_work_ids = [f"LH-CASE-{i}" for i in range(540, 592)]
    scope_work_ids.append("LH-CASE-592")
    
    results = []
    classification_counts = {}
    
    for work_id in scope_work_ids:
        final_classification = classify_work(work_id, shipped_registry)
        
        contract_exists = (WORK_ITEMS_DIR / f"{work_id}_contract.json").exists()
        evidence_exists = (EVIDENCE_DIR / f"{work_id}_evidence.json").exists()
        in_registry = work_id in shipped_registry
        
        results.append({
            "work_id": work_id,
            "in_scope": work_id != "LH-CASE-592",
            "contract_exists": contract_exists,
            "contract_status": get_contract_status(work_id),
            "execution_status": "EXECUTED" if evidence_exists else "NOT_EXECUTED",
            "evidence_exists": evidence_exists,
            "evidence_status": get_evidence_info(work_id)["status"] if evidence_exists else None,
            "test_result": get_evidence_info(work_id)["test_result"] if evidence_exists else None,
            "registry_status": "REGISTERED" if in_registry else "UNREGISTERED",
            "duplicate_status": "SUPERSEDED" if work_id == "LH-CASE-592" else "ORIGINAL",
            "final_classification": final_classification
        })
        
        if final_classification not in classification_counts:
            classification_counts[final_classification] = 0
        classification_counts[final_classification] += 1
    
    print("| Work ID | In Scope | Contract | Execution | Evidence | Evidence Status | Test | Registry | Duplicate | Final Classification |")
    print("|---------|----------|----------|-----------|----------|------------------|------|----------|-----------|----------------------|")
    
    for row in results:
        print(f"| {row['work_id']} | {row['in_scope']} | {row['contract_exists']} | {row['execution_status']} | {row['evidence_exists']} | {row['evidence_status'] or 'N/A'} | {row['test_result'] or 'N/A'} | {row['registry_status']} | {row['duplicate_status']} | {row['final_classification']} |")
    
    print("\n### Classification Counts:")
    for classification, count in sorted(classification_counts.items()):
        print(f"- {classification}: {count}")
    
    total = sum(classification_counts.values())
    total_shipped = classification_counts.get("SHIPPED_REGISTERED", 0) + classification_counts.get("SHIPPED_UNREGISTERED", 0)
    
    print(f"\nTotal entries (including duplicate): {total}")
    print(f"Scope size (excluding duplicate): 52")
    print(f"Total SHIPPED: {total_shipped}")
    print(f"SHIPPED_REGISTERED: {classification_counts.get('SHIPPED_REGISTERED', 0)}")
    print(f"SHIPPED_UNREGISTERED: {classification_counts.get('SHIPPED_UNREGISTERED', 0)}")
    print(f"READY_NOT_EXECUTED: {classification_counts.get('READY_NOT_EXECUTED', 0)}")
    print(f"DUPLICATE_OR_SUPERSEDED: {classification_counts.get('DUPLICATE_OR_SUPERSEDED', 0)}")

if __name__ == "__main__":
    main()