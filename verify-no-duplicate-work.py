#!/usr/bin/env python3
import json
from pathlib import Path
from collections import defaultdict

REGISTRY_PATH = Path("/home/ios-id/eos/.eos-state/war-room/shipped-slices.json")

def load_json(path):
    with open(path, 'r') as f:
        return json.load(f)

def main():
    registry = load_json(REGISTRY_PATH)
    shipped_slices = registry.get('shipped_slices', [])
    
    print("=== VERIFICATION: NO DUPLICATE WORK & COMPLETENESS ===")
    print(f"Total entries: {len(shipped_slices)}")
    print()
    
    id_counts = defaultdict(int)
    title_counts = defaultdict(int)
    
    for entry in shipped_slices:
        work_id = entry.get('id', '')
        title = entry.get('title', '')
        
        id_counts[work_id] += 1
        title_counts[title] += 1
    
    print("Duplicate ID check:")
    duplicate_ids = [id for id, count in id_counts.items() if count > 1]
    if duplicate_ids:
        print(f"  ❌ Found duplicate IDs: {duplicate_ids}")
        for id in duplicate_ids:
            print(f"    {id}: {id_counts[id]} occurrences")
    else:
        print("  ✅ No duplicate IDs — all IDs are unique")
    print()
    
    print("Duplicate title check:")
    duplicate_titles = [title for title, count in title_counts.items() if count > 1]
    if duplicate_titles:
        print(f"  ⚠️  Found duplicate titles: {len(duplicate_titles)}")
        for title in duplicate_titles[:5]:
            print(f"    '{title}': {title_counts[title]} occurrences")
    else:
        print("  ✅ No duplicate titles — all titles are unique")
    print()
    
    print("Status distribution:")
    status_counts = defaultdict(int)
    for entry in shipped_slices:
        status = entry.get('status', 'UNKNOWN')
        status_counts[status] += 1
    for status, count in status_counts.items():
        print(f"  {status}: {count}")
    print()
    
    print("Test status distribution:")
    test_status_counts = defaultdict(int)
    for entry in shipped_slices:
        test_status = entry.get('test_status', 'UNKNOWN')
        test_status_counts[test_status] += 1
    for test_status, count in test_status_counts.items():
        print(f"  {test_status}: {count}")
    print()
    
    print("Reuse percentage distribution:")
    reuse_counts = defaultdict(int)
    for entry in shipped_slices:
        reuse = entry.get('reuse_percentage', 0)
        reuse_counts[reuse] += 1
    for reuse, count in sorted(reuse_counts.items()):
        print(f"  {reuse}%: {count}")
    
    print()
    print("=== SUMMARY ===")
    print(f"  Unique IDs: {len(id_counts)} / {len(shipped_slices)}")
    print(f"  Unique titles: {len(title_counts)} / {len(shipped_slices)}")
    print(f"  All SHIPPED: {status_counts.get('SHIPPED', 0) == len(shipped_slices)}")
    print(f"  All PASS: {test_status_counts.get('PASS', 0) == len(shipped_slices)}")
    print(f"  All 100% reuse: {reuse_counts.get(100, 0) == len(shipped_slices)}")

if __name__ == "__main__":
    main()