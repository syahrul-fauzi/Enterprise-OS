#!/bin/bash

echo "=== BASELINE RECONCILIATION ==="
echo ""

# Count total evidence files
total_evidence=$(ls -1 .eos-state/evidence/*.json | wc -l)
echo "Total evidence files: $total_evidence"

# Count SHIPPED evidence
shipped_count=0
for file in .eos-state/evidence/*.json; do
  if grep -q '"status": "SHIPPED"' "$file" || grep -q '"verdict": "ALL_PASSED"' "$file"; then
    ((shipped_count++))
  fi
done
echo "Total SHIPPED evidence: $shipped_count"

# Count LH-CASE contracts
lh_case_contracts=$(ls -1 .eos-state/work-items/LH-CASE-*_contract.json | wc -l)
echo "Total LH-CASE contracts: $lh_case_contracts"

# List highest LH-CASE contracts
echo ""
echo "Top 5 highest LH-CASE contracts:"
ls -1 .eos-state/work-items/LH-CASE-*_contract.json | sort -t'-' -k2 -n | tail -5

# Check LH-CASE 559 and 591 status
echo ""
echo "=== Conflict Check domain status ==="
for case in 559 591 592; do
  contract_file=".eos-state/work-items/LH-CASE-${case}_contract.json"
  evidence_file=".eos-state/evidence/LH-CASE-${case}_evidence.json"
  
  echo ""
  echo "LH-CASE-${case}:"
  if [ -f "$contract_file" ]; then
    jq .user_job "$contract_file"
    jq .status "$contract_file"
  else
    echo "Contract: MISSING"
  fi
  
  if [ -f "$evidence_file" ]; then
    jq .status "$evidence_file"
    jq .test_result "$evidence_file"
  else
    echo "Evidence: MISSING"
  fi
done