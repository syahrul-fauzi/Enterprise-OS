#!/usr/bin/env python3
import os
import json

WORK_ITEMS_DIR = "/home/ios-id/eos/.eos-state/work-items"
EVIDENCE_DIR = "/home/ios-id/eos/.eos-state/evidence"
SHIPPED_SLICES_PATH = "/home/ios-id/eos/.eos-state/war-room/shipped-slices.json"

def get_work_ids_in_scope(start=540, end=591):
    return [f"LH-CASE-{str(i).zfill(3)}" for i in range(start, end + 1)]

def load_shipped_slices():
    with open(SHIPPED_SLICES_PATH, 'r') as f:
        data = json.load(f)
        return {item['id']: item for item in data['shipped_slices']}

def has_contract(work_id):
    contract_path = os.path.join(WORK_ITEMS_DIR, f"{work_id}_contract.json")
    return os.path.exists(contract_path)

def has_evidence(work_id):
    evidence_path = os.path.join(EVIDENCE_DIR, f"{work_id}_evidence.json")
    return os.path.exists(evidence_path)

def get_evidence_status(work_id):
    evidence_path = os.path.join(EVIDENCE_DIR, f"{work_id}_evidence.json")
    if os.path.exists(evidence_path):
        with open(evidence_path, 'r') as f:
            data = json.load(f)
            return data.get('status'), data.get('test_result')
    return None, None

def classify_work(work_id, shipped_registry):
    in_scope = True
    contract_exists = has_contract(work_id)
    evidence_exists = has_evidence(work_id)
    in_registry = work_id in shipped_registry
    
    execution_status = "EXECUTED" if evidence_exists else "NOT_EXECUTED"
    evidence_status, test_result = get_evidence_status(work_id) if evidence_exists else (None, None)
    registry_status = "REGISTERED" if in_registry else "UNREGISTERED"
    
    duplicate_status = "DUPLICATE" if work_id == "LH-CASE-592" else "ORIGINAL"
    
    if duplicate_status == "DUPLICATE":
        final_classification = "DUPLICATE_OR_SUPERSEDED"
    elif evidence_status == "SHIPPED" and test_result == "PASS":
        if in_registry:
            final_classification = "SHIPPED_REGISTERED"
        else:
            final_classification = "SHIPPED_UNREGISTERED"
    elif contract_exists and not evidence_exists:
        final_classification = "READY_NOT_EXECUTED"
    else:
        final_classification = "INSUFFICIENT_EVIDENCE"
    
    return {
        "work_id": work_id,
        "in_scope": in_scope,
        "contract_exists": contract_exists,
        "execution_status": execution_status,
        "evidence_exists": evidence_exists,
        "evidence_status": evidence_status,
        "test_result": test_result,
        "registry_status": registry_status,
        "duplicate_status": duplicate_status,
        "final_classification": final_classification
    }

def main():
    work_ids = get_work_ids_in_scope()
    shipped_registry = load_shipped_slices()
    
    manifest = []
    for work_id in work_ids:
        entry = classify_work(work_id, shipped_registry)
        manifest.append(entry)
    
    print("| Work ID | In Scope | Contract | Execution | Evidence | Evidence Status | Test | Registry | Duplicate | Final Classification |")
    print("|---------|----------|----------|-----------|----------|------------------|------|----------|-----------|----------------------|")
    
    classification_counts = {}
    for entry in manifest:
        classif = entry['final_classification']
        classification_counts[classif] = classification_counts.get(classif, 0) + 1
        
        print(f"| {entry['work_id']} | {entry['in_scope']} | {entry['contract_exists']} | {entry['execution_status']} | {entry['evidence_exists']} | {entry['evidence_status'] or '-'} | {entry['test_result'] or '-'} | {entry['registry_status']} | {entry['duplicate_status']} | {entry['final_classification']} |")
    
    print("\n### Classification Counts:")
    for classif, count in sorted(classification_counts.items()):
        print(f"- {classif}: {count}")
    
    total = sum(classification_counts.values())
    print(f"\nTotal entries: {total}")
    print(f"Expected scope size: {len(work_ids)}")
    
    shipped_total = classification_counts.get('SHIPPED_REGISTERED', 0) + classification_counts.get('SHIPPED_UNREGISTERED', 0)
    print(f"\nTotal SHIPPED: {shipped_total}")
    print(f"SHIPPED_REGISTERED: {classification_counts.get('SHIPPED_REGISTERED', 0)}")
    print(f"SHIPPED_UNREGISTERED: {classification_counts.get('SHIPPED_UNREGISTERED', 0)}")

if __name__ == "__main__":
    main()