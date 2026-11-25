#!/usr/bin/env python3
import json
from pathlib import Path

EVIDENCE_DIR = Path("/home/ios-id/eos/.eos-state/evidence")

def main():
    sample_files = list(EVIDENCE_DIR.glob("LH-CASE-54*_evidence.json"))[:5]
    
    print("=== EVIDENCE FILE STRUCTURE SAMPLE ===")
    for file_path in sample_files:
        print(f"\nFile: {file_path.name}")
        with open(file_path, 'r') as f:
            evidence = json.load(f)
        print(json.dumps(evidence, indent=2))
    
    all_evidence_files = list(EVIDENCE_DIR.glob("*_evidence.json"))
    print(f"\nTotal evidence files found: {len(all_evidence_files)}")
    
    if all_evidence_files:
        print("\nChecking confidence_score field presence:")
        for file_path in all_evidence_files[:10]:
            with open(file_path, 'r') as f:
                evidence = json.load(f)
            has_confidence = 'confidence_score' in evidence
            status = evidence.get('status', 'NO_STATUS')
            print(f"  - {file_path.stem}: has_confidence={has_confidence}, status={status}")

if __name__ == "__main__":
    main()