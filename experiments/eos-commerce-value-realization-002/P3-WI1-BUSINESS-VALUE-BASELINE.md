# P3-WI1 — BUSINESS VALUE BASELINE

**Status:** IN PROGRESS — Observability integration verified, gap identified
**Gate:** G1 — Conditional Approval
**Objective:** Establish measured baseline before pilot, without new dashboard or capability construction

---

## 1. BASELINE CLASSIFICATION FRAMEWORK

Clear separation between four baseline categories:

| Category | Definition | Source |
|----------|------------|--------|
| **Measured Baseline** | Actual values from existing transaction/sandbox data | Runtime evidence, test execution records |
| **Test Benchmark** | Performance measurements from Phase 2 load testing | V2-WI9 performance verification |
| **Assumptions** | Estimates not yet verified by actual data | Domain knowledge, provider pricing |
| **Target** | Values to be achieved during pilot | Derived from measured baseline |

---

## 2. MEASURED BASELINE — EXISTING DATA INVENTORY

### 2.1 Transaction Performance Benchmark (Test Benchmark)
| Metric | Measured Value | Test Configuration | Notes |
|--------|-----------------|--------------------|-------|
| Transaction response time | < 100ms | Load test environment, average latency | Needs p95/p99 validation during pilot |
| Transaction throughput | 1,200 TPS | Peak load test, sustained duration | Needs validation against actual business workload |
| CPU utilization | 45% | Normal load conditions | |
| Memory utilization | 52% | Normal load conditions | |
| Scalability linearity | 0.97 | Linear scaling test | |

**Test Benchmark Context:**
- Workload type: Synthetic transaction load test
- Test duration: Not specified in existing report
- Environment: Test infrastructure, not production
- Latency definition: Average response time, p95/p99 not documented

### 2.2 Existing Evidence & Observability Capabilities (Measured Baseline)
| Capability | Status | Evidence |
|------------|--------|----------|
| ObservabilityService | ✅ Implemented | 100+ existing log entries |
| RuntimeInvocation contract | ✅ Defined | Standard interface |
| EvidenceService | ✅ Implemented | `recordRuntimeInvocation` available |
| runtime-invocations.jsonl | ✅ Populated | 100+ invocation records |
| Distributed trace hierarchy | ✅ Tested | Across 4 product lines |
| OperationalAssuranceConsolidationService | ✅ Implemented | api-platform integration |

### 2.3 Commerce Integration Gap (Measured Baseline)
| Gap | Status | Description |
|-----|--------|-------------|
| Commerce-product observability integration | ❌ Missing | No `recordRuntimeInvocation` references in commerce-product |
| Commerce transaction trace hierarchy | ❌ Missing | Transaction flows not yet using standardized observability |
| Commerce-specific metrics | ❌ Missing | No GMV, fee, margin metrics defined |

---

## 3. MEASUREMENT CONTRACT — ECONOMIC OUTCOMES

Every metric has defined formula, unit, data source, and calculation rules:

| Metric | Formula | Unit | Data Source | Status |
|--------|---------|------|-------------|--------|
| GMV | Sum of successful transaction values | Currency | Transaction records | Framework exists, pending data |
| Net revenue | Revenue - cancellations/refunds per accounting policy | Currency | Reconciliation records | Framework exists, pending data |
| Contribution margin/order | Net revenue - variable costs per order | Currency | Transaction + provider records | Framework exists, pending data |
| Cost per order | Total operational costs / completed orders | Currency | Cost allocation records | Framework exists, pending data |
| Refund & cancellation loss | Sum of refunded/cancelled transaction values | Currency | Refund records | Framework exists, pending data |

---

## 4. MEASUREMENT CONTRACT — OPERATIONAL OUTCOMES

| Metric | Formula | Unit | Data Source | Status |
|--------|---------|------|-------------|--------|
| Order completion rate | Completed orders / valid orders | Percentage | Transaction records | Framework exists, pending data |
| Payment success rate | Successful payments / valid payment attempts | Percentage | Payment records | Framework exists, pending data |
| Fulfillment success rate | Successful fulfillment / orders requiring fulfillment | Percentage | Fulfillment records | Framework exists, pending data |
| Reconciliation variance | Unreconciled transaction value / total reconciled value | Percentage | Reconciliation records | Framework exists, pending data |
| Recovery success rate | Recoverable failures with verified outcome / total recoverable failures | Percentage | Recovery records | Framework exists, pending data |
| Manual intervention rate | Transactions requiring human intervention / eligible transactions | Percentage | Exception records | Framework exists, pending data |

---

## 5. MEASUREMENT CONTRACT — AGENTIC LEVERAGE

| Metric | Formula | Unit | Data Source | Status |
|--------|---------|------|-------------|--------|
| Autonomous completion rate | Work reaching authorized outcome without human intervention | Percentage | Execution records | Framework exists, pending data |
| Human intervention time | Human time required to complete one transaction | Time | Intervention logs | Framework exists, pending data |
| Exception resolution time | Time from exception detection to verified outcome | Time | Exception records | Framework exists, pending data |
| Evidence completeness | Transactions with sufficient audit/reconciliation evidence | Percentage | Evidence registry | Framework exists, pending data |
| Cost per successful Work | Computation + provider + operational cost per successful Work | Currency | Cost records | Framework exists, pending data |

---

## 6. DATA PROVENANCE REQUIREMENTS

Every measurement result must be correlatable to:
- `logicalWorkId` — Unique Work identifier
- Tenant — Tenant context for the transaction
- Provider — External provider involved
- Evidence — Supporting evidence chain
- Timestamp — Transaction execution time

---

## 7. NEXT ACTIONS

1. **Commerce observability integration** — Connect commerce-product to existing `recordRuntimeInvocation` capability (100% reuse, no new primitives)
2. **Sandbox transaction collection** — Gather existing sandbox transaction records for initial baseline measurement
3. **Provider cost mapping** — Document existing provider pricing and cost structures
4. **Pilot boundary definition** — Prepare G2 Pilot Readiness package with tenant, provider, channel, transaction limits

---

**Architectural Guardrails:** No new dashboard, no new Core primitives, no new commerce orchestrator. All measurements derived from existing transaction and evidence records.