#!/bin/bash

echo "=== REKONSILIASI BASELINE ROADMAP ==="
echo ""

# 1. Hitung total work item contracts
total_contracts=$(ls -1 /home/ios-id/eos/.eos-state/work-items/LH-CASE-*_contract.json | wc -l)
echo "Total work item contracts: $total_contracts"

# 2. Hitung total evidence files
total_evidence=$(ls -1 /home/ios-id/eos/.eos-state/evidence/LH-CASE-*_evidence.json | wc -l)
echo "Total evidence files: $total_evidence"

# 3. Hitung work item dengan status SHIPPED
shipped_count=0
for file in /home/ios-id/eos/.eos-state/evidence/LH-CASE-*_evidence.json; do
  if grep -q '"status": "SHIPPED"' "$file"; then
    shipped_count=$((shipped_count + 1))
  fi
done
echo "Total work item SHIPPED: $shipped_count"

echo ""
echo "=== RENTANG WORK ID ==="
# 4. Cari rentang work ID tertinggi
highest_id=0
for file in /home/ios-id/eos/.eos-state/work-items/LH-CASE-*_contract.json; do
  filename=$(basename "$file")
  id=$(echo "$filename" | grep -oE '[0-9]+' | head -1)
  if [ "$id" -gt "$highest_id" ]; then
    highest_id=$id
  fi
done
echo "Highest LH-CASE number: $highest_id"