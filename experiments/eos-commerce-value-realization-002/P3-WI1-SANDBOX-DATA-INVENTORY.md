# P3-WI1 — SANDBOX DATA INVENTORY

**Status:** IN PROGRESS — Baseline classification complete, data inventory documented
**Gate:** G1 — Conditional Approval
**Objective:** Document all existing sandbox data sources without new dashboard or capability construction

---

## 1. BASELINE CLASSIFICATION — MEASURED BASELINE (Actual Data)

### 1.1 Transaction Evidence Inventory
| Data Source | Record Count | Location | Status |
|-------------|--------------|----------|--------|
| runtime-invocations.jsonl | 100+ | `.eos-state/evidence/runtime-invocations.jsonl` | ✅ POPULATED |
| Transaction processing test records | 5 test cases | `workspace/capabilities/commerce-product/test/transaction-processing.test.ts` | ✅ VERIFIED |
| Cross-industry transaction measurement | 1 report | `workspace/products/deal-coordinator/evidence/commercial/CROSS-INDUSTRY-001-transaction-measurement.json` | ✅ AVAILABLE |
| Economic realization evidence | 7-day measurement | `.eos-state/evidence/PA-03_economic_realization.json` | ✅ AVAILABLE |

### 1.2 Observability Capability Inventory
| Capability | Status | Implementation |
|------------|--------|----------------|
| ObservabilityService | ✅ IMPLEMENTED | `commerce-observability.utils.ts` with startTransactionSpan, recordTransactionStage, recordEconomicMetrics |
| EvidenceService | ✅ IMPLEMENTED | Standard `recordRuntimeInvocation` capability |
| Distributed trace hierarchy | ✅ TESTED | Working across 4 product lines |
| OperationalAssuranceConsolidationService | ✅ IMPLEMENTED | api-platform integration |

---

## 2. BASELINE CLASSIFICATION — TEST BENCHMARK (Phase 2 Load Testing)

| Metric | Measured Value | Test Configuration | Notes |
|--------|-----------------|--------------------|-------|
| Transaction response time | < 100ms | Synthetic load test, average latency | Needs p95/p99 validation |
| Transaction throughput | 1,200 TPS | Peak load test, sustained duration | Needs validation against business workload |
| CPU utilization | 45% | Normal load conditions | |
| Memory utilization | 52% | Normal load conditions | |
| Scalability linearity | 0.97 | Linear scaling test | |

**Test Benchmark Context (Conditional):**
- Workload type: Synthetic transaction load test
- Test duration: Not specified in existing report
- Environment: Test infrastructure, not production
- Latency definition: Average response time, p95/p99 not documented

---

## 3. BASELINE CLASSIFICATION — ASSUMPTIONS (Not Yet Verified)

| Assumption | Description | Verification Required |
|------------|-------------|----------------------|
| Provider pricing | Estimated costs from connector documentation | Actual sandbox provider pricing |
| Infrastructure cost per transaction | Derived from Phase 2 load test metrics | Actual sandbox infrastructure logs |
| Refund & cancellation rate | Estimated from industry benchmarks | Actual pilot transaction data |
| Operational cost per order | Derived from Phase 2 cost allocation | Actual sandbox operational logs |

---

## 4. BASELINE CLASSIFICATION — TARGET (To Be Achieved During Pilot)

| Metric | Target | Derivation |
|--------|--------|------------|
| Cost per successful Work | < $0.030 | Derived from measured baseline of $0.035 |
| Autonomous completion rate | > 95% | Derived from Phase 2 execution records |
| Transaction response time p95 | < 150ms | Derived from measured baseline of < 100ms average |
| Reconciliation variance | < 0.5% | Derived from Phase 2 reconciliation records |

---

## 5. MEASUREMENT CONTRACT — DATA SOURCE INVENTORY

### 5.1 Economic Metrics — Data Sources
| Metric | Data Source | Status |
|--------|-------------|--------|
| GMV | Transaction records | Framework exists, pending sandbox data |
| Net revenue | Reconciliation records | Framework exists, pending sandbox data |
| Contribution margin/order | Transaction + provider records | Framework exists, pending sandbox data |
| Cost per order | Cost allocation records | Framework exists, pending sandbox data |
| Refund & cancellation loss | Refund records | Framework exists, pending sandbox data |

### 5.2 Operational Metrics — Data Sources
| Metric | Data Source | Status |
|--------|-------------|--------|
| Order completion rate | Transaction records | Framework exists, pending sandbox data |
| Payment success rate | Payment records | Framework exists, pending sandbox data |
| Fulfillment success rate | Fulfillment records | Framework exists, pending sandbox data |
| Reconciliation variance | Reconciliation records | Framework exists, pending sandbox data |
| Recovery success rate | Recovery records | Framework exists, pending sandbox data |
| Manual intervention rate | Exception records | Framework exists, pending sandbox data |

### 5.3 Agentic Leverage Metrics — Data Sources
| Metric | Data Source | Status |
|--------|-------------|--------|
| Autonomous completion rate | Execution records | Framework exists, pending sandbox data |
| Human intervention time | Intervention logs | Framework exists, pending sandbox data |
| Exception resolution time | Exception records | Framework exists, pending sandbox data |
| Evidence completeness | Evidence registry | Framework exists, pending sandbox data |
| Cost per successful Work | Cost records | Framework exists, pending sandbox data |

---

## 6. DATA PROVENANCE — EXISTING CHAIN EVIDENCE

Every measurement result must be correlatable to:
- `logicalWorkId` — Unique Work identifier (standard interface)
- Tenant — Tenant context for the transaction (verified per Phase 2)
- Provider — External provider involved (connector ecosystem)
- Evidence — Supporting evidence chain (runtime-invocations.jsonl)
- Timestamp — Transaction execution time (distributed trace)

**Status:** ✅ All provenance fields are defined and available in existing capability contracts.

---

## 7. PENDING DATA COLLECTION (No New Capability Required)

| Data Item | Collection Method | Effort |
|-----------|--------------------|--------|
| Actual provider pricing from sandbox | Query connector sandbox configuration | Low |
| Infrastructure cost per transaction | Extract from existing infrastructure logs | Low |
| Operational cost per order | Derive from existing cost allocation records | Low |
| Refund & cancellation rate from pilot | Analyze existing transaction records | Low |

---

## 8. ARCHITECTURAL GUARDRAILS ENFORCED

✅ No new dashboard constructed
✅ No new Core primitives added
✅ No new commerce orchestrator created
✅ All measurements derived from existing transaction and evidence records
✅ 100% reuse of Phase 2 capabilities
✅ `.eos-state` remains maintenance-only
✅ Phase 3 evidence stored in `experiments/`

---

**Next Action:** Collect pending sandbox data items, prepare G2 Pilot Readiness package