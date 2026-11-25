import os
import json

crud_domains = [
    "Conflict Check",
    "Conflict Check Item", 
    "Party",
    "Time Entry",
    "Expense",
    "Invoice",
    "Payment",
    "Note",
    "Document",
    "Task",
    "Hearing",
    "Legal Case"
]

work_items_dir = "/home/ios-id/eos/.eos-state/work-items"
evidence_dir = "/home/ios-id/eos/.eos-state/evidence"

crud_slice_count = 0
crud_shipped_count = 0

print("CRUD DOMAIN SUBSET ANALYSIS:")
print("=" * 80)
print(f"{'Domain':<25} {'Total':>6} {'Shipped':>8} {'Remaining':>10} {'Completion':>10}")
print("-" * 80)

for domain in crud_domains:
    domain_total = 0
    domain_shipped = 0
    
    for filename in sorted(os.listdir(work_items_dir)):
        if filename.startswith("LH-CASE-") and filename.endswith("_contract.json"):
            work_id = filename.replace("_contract.json", "")
            with open(os.path.join(work_items_dir, filename), 'r') as f:
                contract = json.load(f)
            
            user_job = contract.get("user_job", "").lower()
            match = False
            
            if domain == "Conflict Check" and "conflict check" in user_job and "item" not in user_job:
                match = True
            elif domain == "Conflict Check Item" and "conflict check item" in user_job:
                match = True
            elif domain == "Party" and "party" in user_job:
                match = True
            elif domain == "Time Entry" and "time entry" in user_job:
                match = True
            elif domain == "Expense" and "expense" in user_job:
                match = True
            elif domain == "Invoice" and "invoice" in user_job and "case" not in user_job:
                match = True
            elif domain == "Payment" and "payment" in user_job:
                match = True
            elif domain == "Note" and "note" in user_job and "case" not in user_job:
                match = True
            elif domain == "Document" and "document" in user_job:
                match = True
            elif domain == "Task" and "task" in user_job:
                match = True
            elif domain == "Hearing" and "hearing" in user_job:
                match = True
            elif domain == "Legal Case" and "case" in user_job and "legal" in user_job:
                match = True
            
            if match:
                domain_total += 1
                has_evidence = os.path.exists(os.path.join(evidence_dir, f"{work_id}_evidence.json"))
                if has_evidence:
                    domain_shipped += 1
    
    crud_slice_count += domain_total
    crud_shipped_count += domain_shipped
    completion = domain_shipped / domain_total * 100 if domain_total > 0 else 0
    print(f"{domain:<25} {domain_total:>6} {domain_shipped:>8} {domain_total-domain_shipped:>10} {completion:>9.1f}%")

print("-" * 80)
overall_completion = crud_shipped_count / crud_slice_count * 100 if crud_slice_count > 0 else 0
print(f"{'TOTAL CRUD SUBSET':<25} {crud_slice_count:>6} {crud_shipped_count:>8} {crud_slice_count-crud_shipped_count:>10} {overall_completion:>9.1f}%")

print(f"\nCALCULATION VERIFICATION:")
print(f"8 domains × 4 slices = {8*4}")
print(f"2 domains × 3 slices = {2*3}")
print(f"Total = {8*4 + 2*3}")
print(f"Shipped = {crud_shipped_count}")
print(f"Remaining = {crud_slice_count - crud_shipped_count}")
print(f"Completion = {crud_shipped_count}/{crud_slice_count} × 100 = {overall_completion:.2f}%")