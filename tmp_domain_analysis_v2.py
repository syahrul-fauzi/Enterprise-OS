import os
import json
from collections import defaultdict

work_items_dir = "/home/ios-id/eos/.eos-state/work-items"
evidence_dir = "/home/ios-id/eos/.eos-state/evidence"

domain_counts = defaultdict(lambda: {"total": 0, "shipped": 0, "ready": 0, "in_progress": 0, "work_ids": []})

for filename in sorted(os.listdir(work_items_dir)):
    if filename.startswith("LH-CASE-") and filename.endswith("_contract.json"):
        work_id = filename.replace("_contract.json", "")
        with open(os.path.join(work_items_dir, filename), 'r') as f:
            contract = json.load(f)
        
        user_job = contract.get("user_job", "")
        status = contract.get("status", "UNKNOWN")
        
        domain = "UNKNOWN"
        user_job_lower = user_job.lower()
        
        if "conflict check item" in user_job_lower:
            domain = "Conflict Check Item"
        elif "conflict check" in user_job_lower:
            domain = "Conflict Check"
        elif "invoice" in user_job_lower and "case" not in user_job_lower:
            domain = "Invoice"
        elif "payment" in user_job_lower:
            domain = "Payment"
        elif "time entry" in user_job_lower:
            domain = "Time Entry"
        elif "expense" in user_job_lower:
            domain = "Expense"
        elif "note" in user_job_lower and "case" not in user_job_lower:
            domain = "Note"
        elif "party" in user_job_lower:
            domain = "Party"
        elif "document" in user_job_lower:
            domain = "Document"
        elif "hearing" in user_job_lower:
            domain = "Hearing"
        elif "task" in user_job_lower:
            domain = "Task"
        elif "reminder" in user_job_lower:
            domain = "Reminder"
        elif "role" in user_job_lower:
            domain = "Role"
        elif "user" in user_job_lower and "view" in user_job_lower:
            domain = "User"
        elif "capability" in user_job_lower:
            domain = "Capability"
        elif "procedure" in user_job_lower:
            domain = "Procedure"
        elif "work" in user_job_lower:
            domain = "Work"
        elif "case" in user_job_lower:
            domain = "Legal Case"
        else:
            domain = "Other"
        
        has_evidence = os.path.exists(os.path.join(evidence_dir, f"{work_id}_evidence.json"))
        
        domain_counts[domain]["total"] += 1
        domain_counts[domain]["work_ids"].append(work_id)
        if has_evidence:
            domain_counts[domain]["shipped"] += 1
        elif status == "READY":
            domain_counts[domain]["ready"] += 1
        elif status == "IN_PROGRESS":
            domain_counts[domain]["in_progress"] += 1

print("DOMAIN BREAKDOWN (CORRECTED):")
print("=" * 80)
for domain, counts in sorted(domain_counts.items()):
    print(f"{domain}:")
    print(f"  Total: {counts['total']}")
    print(f"  Shipped: {counts['shipped']}")
    print(f"  Ready: {counts['ready']}")
    print(f"  In Progress: {counts['in_progress']}")
    if counts['total'] > 0:
        print(f"  Completion: {counts['shipped']/counts['total']*100:.1f}%")
    print(f"  Sample IDs: {counts['work_ids'][:5]}...")
    print()

print("\nSUMMARY:")
print("=" * 80)
total_all = sum(c["total"] for c in domain_counts.values())
total_shipped = sum(c["shipped"] for c in domain_counts.values())
print(f"Total work items: {total_all}")
print(f"Total shipped: {total_shipped}")
print(f"Overall completion: {total_shipped/total_all*100:.1f}%")

print("\nDOMAINS WITH 4 OR FEWER ITEMS (CRUD DOMAIN CANDIDATES):")
print("=" * 80)
for domain, counts in sorted(domain_counts.items()):
    if counts['total'] <= 10:
        print(f"{domain}: {counts['total']} items, {counts['shipped']} shipped")