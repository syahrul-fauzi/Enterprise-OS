#!/bin/bash

EOS_STATE_DIR="/home/ios-id/eos/.eos-state/pilot-continuity"

echo "=== EOS PILOT CONTINUITY DASHBOARD ==="
echo "Pilot ID: PILOT-007"
echo "Timestamp: $(date -u +"%Y-%m-%dT%H:%M:%SZ")"
echo ""

echo "=== AUTHORIZATION STATUS ==="
AUTH_STATUS=$(jq -r '.authorization_status' $EOS_STATE_DIR/pilot-authorization.json)
echo "Authorization: $AUTH_STATUS"
echo ""

echo "=== TENANT ONBOARDING STATUS ==="
ONBOARD_STATUS=$(jq -r '.onboarding_status' $EOS_STATE_DIR/tenant-onboarding.json)
ACTIVE_USERS=$(jq -r '.active_users | length' $EOS_STATE_DIR/tenant-onboarding.json)
echo "Onboarding: $ONBOARD_STATUS"
echo "Active Users: $ACTIVE_USERS"
echo ""

echo "=== CONTINUITY STATE ==="
OVERALL_STATUS=$(jq -r '.continuity_state.overall_status' $EOS_STATE_DIR/pilot-continuity-state.json)
echo "Overall Status: $OVERALL_STATUS"
echo ""

echo "=== EXECUTION STATUS ==="
CREATED_WORK=$(jq -r '.dimensions.execution.created_work' $EOS_STATE_DIR/pilot-continuity-state.json)
COMPLETED_WORK=$(jq -r '.dimensions.execution.completed_work' $EOS_STATE_DIR/pilot-continuity-state.json)
echo "Created Work: $CREATED_WORK"
echo "Completed Work: $COMPLETED_WORK"
echo ""

echo "=== OUTCOME CLASSIFICATION ==="
OBSERVED_COUNT=$(jq -r '[.metrics[] | select(.classification == "OBSERVED")] | length' $EOS_STATE_DIR/outcome-classification.json)
ESTIMATED_COUNT=$(jq -r '[.metrics[] | select(.classification == "ESTIMATED")] | length' $EOS_STATE_DIR/outcome-classification.json)
echo "Observed Metrics: $OBSERVED_COUNT"
echo "Estimated Metrics: $ESTIMATED_COUNT"
echo ""

echo "=== PILOT EVALUATION ==="
EVAL_DECISION=$(jq -r '.evaluation.decision' $EOS_STATE_DIR/pilot-evaluation.json)
NEXT_EVAL=$(jq -r '.evaluation.next_evaluation_date' $EOS_STATE_DIR/pilot-evaluation.json)
echo "Evaluation Decision: $EVAL_DECISION"
echo "Next Evaluation: $NEXT_EVAL"
echo ""

echo "=== ADOPTION VERIFICATION ==="
ADOPTION_STATUS=$(jq -r '.adoption_verification.status' $EOS_STATE_DIR/product-adoption-verification.json)
echo "Adoption Verification: $ADOPTION_STATUS"
echo ""

echo "=== DASHBOARD COMPLETE ==="
echo "This is a unified read-model from existing state sources"
echo "No dashboard engine created — all data from existing files"