#!/bin/bash
echo "=== Mencari work item dengan evidence != SHIPPED ==="
for file in /home/ios-id/eos/.eos-state/evidence/LH-CASE-*.json; do
  status=$(grep -o '"status": "[^"]*"' "$file" | cut -d'"' -f4)
  work_id=$(basename "$file" _evidence.json)
  if [ "$status" != "SHIPPED" ]; then
    echo "$work_id: status=$status"
  fi
done