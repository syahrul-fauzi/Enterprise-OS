#!/usr/bin/env python3
import json
import os

WORK_ITEMS_DIR = "/home/ios-id/eos/.eos-state/work-items"
EVIDENCE_DIR = "/home/ios-id/eos/.eos-state/evidence"
SHIPPED_REGISTRY_PATH = "/home/ios-id/eos/.eos-state/war-room/shipped-slices.json"

def get_scope_work_ids():
    work_ids = []
    for i in range(540, 592):
        work_ids.append(f"LH-CASE-{i}")
    return work_ids

def load_shipped_registry():
    with open(SHIPPED_REGISTRY_PATH, 'r') as f:
        data = json.load(f)
        registry = {}
        for entry in data.get("shipped_slices", []):
            registry[entry["id"]] = entry
        return registry

def classify_work(work_id, shipped_registry):
    contract_path = os.path.join(WORK_ITEMS_DIR, f"{work_id}_contract.json")
    evidence_path = os.path.join(EVIDENCE_DIR, f"{work_id}_evidence.json")
    
    contract_exists = os.path.exists(contract_path)
    evidence_exists = os.path.exists(evidence_path)
    
    in_scope = True
    execution_status = "NOT_EXECUTED"
    evidence_status = "NOT_COLLECTED"
    test_result = "N/A"
    registry_status = "UNREGISTERED"
    duplicate_status = "ORIGINAL"
    final_classification = "READY_NOT_EXECUTED"
    
    if contract_exists:
        execution_status = "READY"
    if evidence_exists:
        execution_status = "EXECUTED"
        with open(evidence_path, 'r') as f:
            evidence_data = json.load(f)
        evidence_status = evidence_data.get("status", "NOT_COLLECTED")
        test_result = evidence_data.get("test_result", "N/A")
    
    if work_id in shipped_registry:
        registry_status = "REGISTERED"
    
    if work_id == "LH-CASE-592":
        duplicate_status = "DUPLICATE"
    
    if duplicate_status == "DUPLICATE":
        final_classification = "DUPLICATE_OR_SUPERSEDED"
    elif evidence_status == "SHIPPED" and test_result == "PASS":
        if registry_status == "REGISTERED":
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
    scope_work_ids = get_scope_work_ids()
    shipped_registry = load_shipped_registry()
    
    results = []
    for work_id in scope_work_ids:
        classification = classify_work(work_id, shipped_registry)
        results.append(classification)
    
    print("| Work ID | In Scope | Contract | Execution | Evidence | Evidence Status | Test | Registry | Duplicate | Final Classification |")
    print("|---------|----------|----------|-----------|----------|------------------|------|----------|-----------|----------------------|")
    
    classification_counts = {}
    for result in results:
        classification = result["final_classification"]
        if classification not in classification_counts:
            classification_counts[classification] = 0
        classification_counts[classification] += 1
        
        print(f"| {result['work_id']} | {result['in_scope']} | {result['contract_exists']} | {result['execution_status']} | {result['evidence_exists']} | {result['evidence_status']} | {result['test_result']} | {result['registry_status']} | {result['duplicate_status']} | {result['final_classification']} |")
    
    print("\n### Classification Counts:")
    for classification, count in classification_counts.items():
        print(f"- {classification}: {count}")
    
    total_entries = len(results)
    total_shipped = classification_counts.get("SHIPPED_REGISTERED", 0) + classification_counts.get("SHIPPED_UNREGISTERED", 0)
    print(f"\nTotal entries: {total_entries}")
    print(f"Expected scope size: 52")
    print(f"Total SHIPPED: {total_shipped}")
    print(f"SHIPPED_REGISTERED: {classification_counts.get('SHIPPED_REGISTERED', 0)}")
    print(f"SHIPPED_UNREGISTERED: {classification_counts.get('SHIPPED_UNREGISTERED', 0)}")

if __name__ == "__main__":
    main()