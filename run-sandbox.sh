#!/bin/bash
for run in 1 2 3; do
  echo "=== Sandbox Run #$run ==="
  START_TIME=$(date +%s%N)
  
  npx tsx workspace/capabilities/commerce-product/test/seed-multiple-scenarios.ts 2>&1
  
  END_TIME=$(date +%s%N)
  DURATION_MS=$(( ($END_TIME - $START_TIME) / 1000000 ))
  echo "Total durasi run #$run: ${DURATION_MS}ms"
  echo "---"
  sleep 2
done