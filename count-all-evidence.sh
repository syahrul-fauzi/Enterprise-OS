#!/bin/bash

echo "=== COUNTING ALL EVIDENCE FILES ==="
echo ""

# Hitung semua file evidence di berbagai lokasi
echo "1. .eos-state/evidence: $(ls -1 .eos-state/evidence/*.json 2>/dev/null | wc -l)"
echo "2. ./evidence: $(ls -1 evidence/*.json 2>/dev/null | wc -l)"
echo "3. .eos-state-Legacy/evidence-verification/evidence: $(ls -1 .eos-state-Legacy/evidence-verification/evidence/*.json 2>/dev/null | wc -l)"
echo "4. capabilities/*/evidence: $(find capabilities -path "*/evidence/*.json" 2>/dev/null | wc -l)"
echo "5. workspace/products/*/evidence: $(find workspace/products -path "*/evidence/*.json" 2>/dev/null | wc -l)"
echo ""

# Hitung total file dengan status SHIPPED di SEMUA direktori
echo "=== TOTAL JSON FILES WITH STATUS: SHIPPED ==="
grep -r '"status": "SHIPPED"' --include="*.json" . | grep -v node_modules | wc -l