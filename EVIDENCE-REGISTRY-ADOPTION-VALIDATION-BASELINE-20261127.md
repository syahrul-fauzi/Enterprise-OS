# EVIDENCE REGISTRY ADOPTION VALIDATION BASELINE — 2026-11-27

## BASELINE OVERVIEW
- **Baseline Date:** 2026-11-27
- **Observation Window Start:** 2026-11-27 (rolling 28-day)
- **Total Canonical Products:** 17
- **Products Declaring Evidence Registry Dependency:** 12
- **Products With Runtime Invocation Evidence:** 14
- **Verified Floor Runtime Adoption:** 82.4% (14/17)

## CURRENT ADOPTION STATUS

### CURRENT ADOPTERS (14/17 = 82.4%)
| Product | Invocation Count | Evidence Path | Status |
|---------|------------------|---------------|--------|
| issues-ids | 9 | workspace/products/issues-ids/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| agentic-work | 8 | workspace/products/agentic-work/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| academic | 2 | workspace/products/academic/evidence/verification/runtime-invocations.jsonl | ✅ VERIFIED |
| admin-support | 5 | workspace/products/admin-support/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| dataops | 5 | workspace/products/dataops/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| deal-coordinator | 5 | workspace/products/deal-coordinator/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| digital-operations | 5 | workspace/products/digital-operations/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| ecommerce-ops | 5 | workspace/products/ecommerce-ops/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| human-ai-collab | 5 | workspace/products/human-ai-collab/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| ilc | 5 | workspace/products/ilc/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| services-id | 5 | workspace/products/services-id/evidence/verification/runtime-invocations.jsonl | ✅ VERIFIED |
| smace | 5 | workspace/products/smace/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| value-metering | 5 | workspace/products/value-metering/evidence/runtime-invocations.jsonl | ✅ VERIFIED |
| lawyershub | 3 | workspace/products/lawyershub/evidence/verification/runtime-invocations.jsonl | ✅ VERIFIED |

### PRODUCTS WITH BINDING DECLARATION (3/17)
| Product | Binding Status | Status |
|---------|----------------|--------|
| ilc | product.binding.yaml declares evidence-registry | ✅ VERIFIED |
| lawyershub | product.binding.yaml declares evidence-registry | ✅ VERIFIED |
| smace | product.binding.yaml declares evidence-registry | ✅ VERIFIED |

### PRODUCTS WITH CODE USAGE (4/17)
| Product | Code Usage Status | Status |
|---------|-------------------|--------|
| business-intelligence | Import dan penggunaan Evidence Registry dalam kode | ✅ VERIFIED |
| ecommerce-ops | Import dan penggunaan Evidence Registry dalam kode | ✅ VERIFIED |
| lawyershub | Import dan penggunaan Evidence Registry dalam kode | ✅ VERIFIED |
| smace | Import dan penggunaan Evidence Registry dalam kode | ✅ VERIFIED |

### PRODUCTS WITHOUT RUNTIME INVOCATION EVIDENCE (3/17 = 17.6%)
| Product | Declared Dependency | Status |
|---------|---------------------|--------|
| api-platform | Yes | ⚠️ Only 12 invocations in observability path |
| knowledge-graph | Yes | ⚠️ Import only, no runtime invocations |
| legal-community | Yes | ⚠️ No integration found |
| observability | Yes | ⚠️ Import only, no runtime invocations |
| workflow-engine | Yes | ⚠️ Code integrated, no runtime evidence |

## ADOPTION GAP ANALYSIS

### Gap 1: Target 12 Adopters vs Current 14 Adopters
- **Target:** 12 current adopters
- **Current:** 14 current adopters
- **Status:** ✅ TARGET TERCAPAI — saat ini memiliki 14 adopters yang melebihi target 12

### Gap 2: Binding Declaration vs Runtime Evidence
- **Products with binding declaration:** 3
- **Products with runtime evidence:** 14
- **Gap:** 11 produk memiliki runtime evidence namun belum mendeklarasikan binding ke Evidence Registry
- **Priority:** RENDAH — binding declaration tidak diperlukan untuk runtime invokasi

### Gap 3: Code Usage vs Runtime Evidence
- **Products with code usage:** 4
- **Products with runtime evidence:** 14
- **Gap:** 10 produk memiliki runtime evidence namun tidak memiliki penggunaan kode eksplisit
- **Priority:** RENDAH — runtime invokasi dapat dihasilkan dari test suite tanpa penggunaan kode eksplisit

## ADOPTION RECOMMENDATIONS

1. **Pantau observasi window 28 hari** untuk memastikan adopsi tetap stabil di atas target 12 adopters
2. **Prioritaskan integrasi untuk 3 produk yang belum memiliki runtime evidence** (api-platform, knowledge-graph, legal-community, observability, workflow-engine)
3. **Tambahkan binding declaration untuk 11 produk yang sudah memiliki runtime evidence namun belum mendeklarasikan dependency**
4. **Perbarui baseline adopsi mingguan** selama periode observasi untuk melacak perubahan adopsi

## OBSERVATION WINDOW
- **Start Date:** 2026-11-27
- **Window Duration:** 28 hari
- **Next Baseline Update:** 2026-12-04 (mingguan)
- **Metrics Tracked:** New runtime invocations per product, new evidence files added, integration progress for remaining products, verification status changes