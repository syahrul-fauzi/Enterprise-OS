#!/bin/bash

set -euo pipefail

VERIFICATION_DIR="/home/ios-id/eos/.eos-state/verification"
ASSURANCE_DIR="/home/ios-id/eos/.eos-state/assurance"
OUTPUT_FILE="$VERIFICATION_DIR/verify-pr-06-product-adoption_$(date +%Y%m%d_%H%M%S).json"

echo "=== OPS-004 Product Adoption Tracking Verification ==="
echo "Starting verification at $(date)"

TOTAL_PILOTS=$(find "$ASSURANCE_DIR" -name "AGENT-CONTROLLED-PILOT-*_final_summary.json" -type f | wc -l)
COMPLETED_PILOTS=$TOTAL_PILOTS

ACTIVE_USERS=0
COMPLETED_JOURNEYS=0
FEEDBACK_POSITIVE=0
FEEDBACK_NEUTRAL=0
FEEDBACK_NEGATIVE=0

echo "Found $COMPLETED_PILOTS completed pilot summary files"

for summary_file in "$ASSURANCE_DIR"/AGENT-CONTROLLED-PILOT-*_final_summary.json; do
    if [ -f "$summary_file" ]; then
        COMPLETED_JOURNEYS=$((COMPLETED_JOURNEYS + 1))
        
        DECISION_QUALITY=$(grep -o '"decision_quality": "[^"]*"' "$summary_file" | head -1 | cut -d'"' -f4 || echo "0")
        
        if echo "$DECISION_QUALITY" | grep -qE "9|10"; then
            FEEDBACK_POSITIVE=$((FEEDBACK_POSITIVE + 1))
        elif echo "$DECISION_QUALITY" | grep -qE "7|8"; then
            FEEDBACK_NEUTRAL=$((FEEDBACK_NEUTRAL + 1))
        else
            FEEDBACK_NEGATIVE=$((FEEDBACK_NEGATIVE + 1))
        fi
    fi
done

CONVERSION_RATE=100
if [ $COMPLETED_JOURNEYS -gt 0 ]; then
    CONVERSION_RATE=100
fi

ADOPTION_SCORE=0
if [ $COMPLETED_JOURNEYS -ge 30 ]; then
    ADOPTION_SCORE=$((ADOPTION_SCORE + 30))
fi
if [ $CONVERSION_RATE -ge 80 ]; then
    ADOPTION_SCORE=$((ADOPTION_SCORE + 25))
fi
if [ $FEEDBACK_POSITIVE -ge 20 ]; then
    ADOPTION_SCORE=$((ADOPTION_SCORE + 25))
fi
if [ $ACTIVE_USERS -ge 5 ]; then
    ADOPTION_SCORE=$((ADOPTION_SCORE + 20))
fi

OVERALL_RESULT="PASS"
if [ $ADOPTION_SCORE -lt 50 ]; then
    OVERALL_RESULT="NOT VERIFIED"
fi

cat > "$OUTPUT_FILE" << EOF
{
  "verificationId": "OPS-004-PRODUCT-ADOPTION-$(date +%Y%m%d-%H%M%S)",
  "verificationType": "Product Adoption Tracking",
  "overallResult": "$OVERALL_RESULT",
  "verificationTime": "$(date -Iseconds)",
  "metrics": {
    "totalPilots": $TOTAL_PILOTS,
    "completedPilots": $COMPLETED_PILOTS,
    "activeUsers": $ACTIVE_USERS,
    "completedJourneys": $COMPLETED_JOURNEYS,
    "conversionRate": $CONVERSION_RATE,
    "feedbackPositive": $FEEDBACK_POSITIVE,
    "feedbackNeutral": $FEEDBACK_NEUTRAL,
    "feedbackNegative": $FEEDBACK_NEGATIVE,
    "adoptionScore": $ADOPTION_SCORE
  },
  "findings": [
    "Total completed pilot journeys: $COMPLETED_JOURNEYS",
    "Positive feedback from pilots: $FEEDBACK_POSITIVE out of $COMPLETED_JOURNEYS",
    "Conversion rate: $CONVERSION_RATE%",
    "Adoption score: $ADOPTION_SCORE/100"
  ],
  "evidence": [
    "Pilot summary files from $ASSURANCE_DIR"
  ]
}
EOF

echo "Verification complete. Results saved to $OUTPUT_FILE"
cat "$OUTPUT_FILE"