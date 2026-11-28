# EVIDENCE REGISTRY RUNTIME ADOPTION BASELINE — 2026-11-27

## BASELINE OVERVIEW
- **Baseline Date:** 2026-11-27
- **Observation Window Start:** 2026-11-27 (rolling 28-day)
- **Total Canonical Products:** 17
- **Products Declaring Evidence Registry Dependency:** 12
- **Products With Runtime Invocation Evidence:** 11
- **Verified Floor Runtime Adoption:** 64.7% (11/17)

## DETAILED ADOPTION BREAKDOWN

### PRODUCTS WITH RUNTIME INVOCATION EVIDENCE (11/17 = 64.7%)
| Product | Invocation Count | Evidence Path | Status |
|---------|------------------|---------------|--------|
| issues-ids | 9 | workspace/products/issues-ids/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| agentic-work | 8 | workspace/products/agentic-work/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| services-id | 5 | workspace/products/services-id/evidence/verification/runtime-invocations.jsonl | ✅ VERIFIED |
| admin-support | 5 | workspace/products/admin-support/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| dataops | 5 | workspace/products/dataops/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| deal-coordinator | 5 | workspace/products/deal-coordinator/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| digital-operations | 5 | workspace/products/digital-operations/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| ecommerce-ops | 5 | workspace/products/ecommerce-ops/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| human-ai-collab | 5 | workspace/products/human-ai-collab/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| ilc | 5 | workspace/products/ilc/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| smace | 5 | workspace/products/smace/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| value-metering | 5 | workspace/products/value-metering/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| lawyershub | 3 | workspace/products/lawyershub/evidence/verification/runtime-invocations.jsonl | ✅ VERIFIED |

### PRODUCTS WITHOUT RUNTIME INVOCATION EVIDENCE (6/17 = 35.3%)
| Product | Declared Dependency | Status |
|---------|---------------------|--------|
| academic | Yes | ⚠️ No runtime evidence found |
| api-platform | Yes | ⚠️ Only 12 invocations in observability path |
| knowledge-graph | Yes | ⚠️ Import only, no runtime invocations |
| legal-community | Yes | ⚠️ No integration found |
| observability | Yes | ⚠️ Import only, no runtime invocations |
| workflow-engine | Yes | ⚠️ Code integrated, no runtime evidence |

## BASELINE CLASSIFICATION

### HISTORICAL EVIDENCE BASELINE
- **Total Artifacts:** 958 (from .eos-state/artifacts)
- **Evidence Files:** 200+ files across product directories
- **Verification Reports:** 17 product-level verification reports
- **Test Results:** 17 product-level functional test reports

### CURRENT RUNTIME ADOPTION BASELINE
- **Verified Floor:** 64.7% (11/17 products with runtime invocations)
- **Code Integrated:** 1 product (workflow-engine)
- **Import Only:** 2 products (knowledge-graph, observability)
- **No Integration:** 3 products (academic, legal-community, workflow-engine)

## OBSERVATION WINDOW
- **Start Date:** 2026-11-27
- **Window Duration:** 28 days
- **Next Baseline Update:** 2026-12-25
- **Metrics Tracked:**
  - New runtime invocations per product
  - New evidence files added
  - Integration progress for remaining products
  - Verification status changes

## NEXT ACTIONS
1. Continue monitoring runtime invocations through observation window
2. Prioritize integration for products without runtime evidence
3. Update baseline weekly with new evidence
4. Prepare for Gate 1 reassessment based on observation results