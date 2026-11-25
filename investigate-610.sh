#!/bin/bash

echo "=== INVESTIGATING 610 SHIPPED BASELINE ==="
echo ""

# Check if there are other evidence directories outside .eos-state/evidence
echo "1. Searching for other evidence directories:"
find . -type d -name "*evidence*" | grep -v node_modules | head -20

echo ""
echo "2. Counting all JSON files that might contain SHIPPED status:"
grep -r '"status": "SHIPPED"' --include="*.json" . | grep -v node_modules | wc -l

echo ""
echo "3. Checking for STATUS.md or scoreboard files:"
find . -name "STATUS.md" -o -name "scoreboard*" -o -name "*shipped*" | grep -v node_modules | head -10

echo ""
echo "4. Checking eos-state.yaml or other state files:"
ls -la .eos-state/

echo ""
echo "5. Checking if there are non-LH-CASE work items that count towards 610:"
non_lh_contracts=$(ls -1 .eos-state/work-items/*.json | grep -v LH-CASE | wc -l)
echo "Non-LH-CASE work item contracts: $non_lh_contracts"

echo ""
echo "6. Checking total work items + evidence:"
total_contracts=$(ls -1 .eos-state/work-items/*_contract.json | wc -l)
total_evidence=$(ls -1 .eos-state/evidence/*.json | wc -l)
echo "Total contracts: $total_contracts"
echo "Total evidence: $total_evidence"
echo "Sum: $((total_contracts + total_evidence))"