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
    
    print("=== REGISTRY STRUCTURE ANALYSIS ===")
    print(f"Total entries: {len(shipped_slices)}")
    print()
    
    if shipped_slices:
        first_entry = shipped_slices[0]
        last_entry = shipped_slices[-1]
        
        print("Fields in first entry:")
        for key, value in first_entry.items():
            print(f"  {key}: {value}")
        print()
        
        print("Sample entries:")
        for i, entry in enumerate(shipped_slices[:5]):
            print(f"  Entry {i+1}: {json.dumps(entry, indent=2)}")
        print()
        
        print("ID range check:")
        ids = [entry.get('id', '') for entry in shipped_slices]
        print(f"  First 5 IDs: {ids[:5]}")
        print(f"  Last 5 IDs: {ids[-5:]}")
        print(f"  Total unique IDs: {len(set(ids))}")

if __name__ == "__main__":
    main()