import os
import json
from collections import defaultdict

work_items_dir = "/home/ios-id/eos/.eos-state/work-items"
evidence_dir = "/home/ios-id/eos/.eos-state/evidence"

domain_counts = defaultdict(lambda: {"total": 0, "shipped": 0, "ready": 0, "in_progress": 0})

for filename in sorted(os.listdir(work_items_dir)):
    if filename.startswith("LH-CASE-") and filename.endswith("_contract.json"):
        work_id = filename.replace("_contract.json", "")
        with open(os.path.join(work_items_dir, filename), 'r') as f:
            contract = json.load(f)
        
        user_job = contract.get("user_job", "")
        status = contract.get("status", "UNKNOWN")
        
        domain = "UNKNOWN"
        if "case" in user_job.lower() and "legal" not in user_job.lower():
            domain = "Legal Case"
        elif "conflict check item" in user_job.lower():
            domain = "Conflict Check Item"
        elif "conflict check" in user_job.lower():
            domain = "Conflict Check"
        elif "invoice" in user_job.lower():
            domain = "Invoice"
        elif "payment" in user_job.lower():
            domain = "Payment"
        elif "time entry" in user_job.lower():
            domain = "Time Entry"
        elif "expense" in user_job.lower():
            domain = "Expense"
        elif "note" in user_job.lower():
            domain = "Note"
        elif "party" in user_job.lower():
            domain = "Party"
        elif "document" in user_job.lower():
            domain = "Document"
        elif "hearing" in user_job.lower():
            domain = "Hearing"
        elif "task" in user_job.lower():
            domain = "Task"
        elif "reminder" in user_job.lower():
            domain = "Reminder"
        elif "role" in user_job.lower():
            domain = "Role"
        elif "user" in user_job.lower() and "view" in user_job.lower():
            domain = "User"
        elif "capability" in user_job.lower():
            domain = "Capability"
        elif "procedure" in user_job.lower():
            domain = "Procedure"
        elif "work" in user_job.lower():
            domain = "Work"
        
        has_evidence = os.path.exists(os.path.join(evidence_dir, f"{work_id}_evidence.json"))
        
        domain_counts[domain]["total"] += 1
        if has_evidence:
            domain_counts[domain]["shipped"] += 1
        elif status == "READY":
            domain_counts[domain]["ready"] += 1
        elif status == "IN_PROGRESS":
            domain_counts[domain]["in_progress"] += 1

print("DOMAIN BREAKDOWN:")
print("=" * 80)
for domain, counts in sorted(domain_counts.items()):
    print(f"{domain}:")
    print(f"  Total: {counts['total']}")
    print(f"  Shipped: {counts['shipped']}")
    print(f"  Ready: {counts['ready']}")
    print(f"  In Progress: {counts['in_progress']}")
    print(f"  Completion: {counts['shipped']/counts['total']*100:.1f}%")
    print()

print("\nSUMMARY:")
print("=" * 80)
total_all = sum(c["total"] for c in domain_counts.values())
total_shipped = sum(c["shipped"] for c in domain_counts.values())
print(f"Total work items: {total_all}")
print(f"Total shipped: {total_shipped}")
print(f"Overall completion: {total_shipped/total_all*100:.1f}%")