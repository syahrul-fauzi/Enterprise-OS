#!/bin/bash
echo "=== VERIFIKASI REKONSILIASI BASELINE ==="
total_contracts=$(ls -1 /home/ios-id/eos/.eos-state/work-items/LH-CASE-*_contract.json | wc -l)
total_evidence=$(ls -1 /home/ios-id/eos/.eos-state/evidence/LH-CASE-*_evidence.json | wc -l)
echo "Total work item contracts: $total_contracts"
echo "Total evidence files: $total_evidence"

echo ""
echo "=== Memeriksa status SHIPPED ==="
shipped_count=0
for file in /home/ios-id/eos/.eos-state/evidence/LH-CASE-*.json; do
  if grep -q '"status": "SHIPPED"' "$file" || grep -q 'ALL_PASSED' "$file"; then
    shipped_count=$((shipped_count + 1))
  fi
done
echo "Total SHIPPED: $shipped_count"

echo ""
echo "=== Highest LH-CASE number ==="
highest=$(ls -1 /home/ios-id/eos/.eos-state/work-items/LH-CASE-*_contract.json | grep -oE 'LH-CASE-[0-9]+' | sed 's/LH-CASE-//' | sort -n | tail -1)
echo "Highest LH-CASE: $highest"