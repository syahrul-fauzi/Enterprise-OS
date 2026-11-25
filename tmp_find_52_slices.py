import os
import json

work_items_dir = "/home/ios-id/eos/.eos-state/work-items"
evidence_dir = "/home/ios-id/eos/.eos-state/evidence"

print("FINDING 52 SLICE SUBSET:")
print("=" * 80)

slice_list = []
for filename in sorted(os.listdir(work_items_dir)):
    if filename.startswith("LH-CASE-") and filename.endswith("_contract.json"):
        work_id = filename.replace("_contract.json", "")
        case_num = int(work_id.split("-")[1])
        
        if case_num >= 556 and case_num <= 590:
            with open(os.path.join(work_items_dir, filename), 'r') as f:
                contract = json.load(f)
            
            user_job = contract.get("user_job", "")
            has_evidence = os.path.exists(os.path.join(evidence_dir, f"{work_id}_evidence.json"))
            status = contract.get("status", "UNKNOWN")
            
            slice_list.append({
                "work_id": work_id,
                "case_num": case_num,
                "user_job": user_job,
                "has_evidence": has_evidence,
                "status": status
            })

print(f"Found {len(slice_list)} slices in range LH-CASE-556 to 590")
print()
print(f"{'Work ID':<12} {'#':>4} {'Status':<8} {'Evidence':<8} {'User Job'}")
print("-" * 80)
for s in sorted(slice_list, key=lambda x: x["case_num"]):
    print(f"{s['work_id']:<12} {s['case_num']:>4} {s['status']:<8} {'YES' if s['has_evidence'] else 'NO':<8} {s['user_job'][:60]}")

print(f"\nSummary:")
print(f"Total: {len(slice_list)}")
print(f"Shipped: {sum(1 for s in slice_list if s['has_evidence'])}")
print(f"Not Shipped: {sum(1 for s in slice_list if not s['has_evidence'])}")