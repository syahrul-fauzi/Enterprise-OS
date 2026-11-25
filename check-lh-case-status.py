#!/usr/bin/env python3
import json
from pathlib import Path

REGISTRY_PATH = Path("/home/ios-id/eos/.eos-state/war-room/shipped-slices.json")

def load_json(path):
    with open(path, 'r') as f:
        return json.load(f)

def main():
    registry = load_json(REGISTRY_PATH)
    shipped_slices = registry.get('shipped_slices', [])
    
    print("=== LH-CASE-* STATUS DETAIL ===")
    print(f"Total LH-CASE entries: {len(shipped_slices)}")
    print()
    
    status_counts = {}
    domain_counts = {}
    pending_items = []
    
    for entry in shipped_slices:
        work_id = entry.get('id', '')
        status = entry.get('status', 'UNKNOWN')
        domain = entry.get('domain', 'UNKNOWN')
        user_job = entry.get('user_job', '')
        
        if status not in status_counts:
            status_counts[status] = 0
        status_counts[status] += 1
        
        if domain not in domain_counts:
            domain_counts[domain] = 0
        domain_counts[domain] += 1
        
        if status != 'SHIPPED':
            pending_items.append({
                'work_id': work_id,
                'status': status,
                'domain': domain,
                'user_job': user_job
            })
    
    print("Status distribution:")
    for status, count in status_counts.items():
        print(f"  {status}: {count}")
    print()
    
    print("Domain distribution:")
    for domain, count in domain_counts.items():
        print(f"  {domain}: {count}")
    print()
    
    if pending_items:
        print(f"Pending items ({len(pending_items)}):")
        for item in pending_items:
            print(f"  - {item['work_id']}: {item['status']} | {item['domain']} | {item['user_job']}")
    else:
        print("✅ No pending items — all items have SHIPPED status")
    print()
    
    print("LH-CASE ID range:")
    if shipped_slices:
        first_id = shipped_slices[0].get('id', '')
        last_id = shipped_slices[-1].get('id', '')
        print(f"  First: {first_id}")
        print(f"  Last: {last_id}")

if __name__ == "__main__":
    main()