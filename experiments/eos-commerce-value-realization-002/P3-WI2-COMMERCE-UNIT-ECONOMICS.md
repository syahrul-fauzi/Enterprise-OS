# P3-WI2 — COMMERCE UNIT ECONOMICS

## EXECUTIVE SUMMARY

**Work Item:** P3-WI2 Commerce Unit Economics  
**Status:** IN PROGRESS — Metrics Framework Defined, Data Source Mapping Complete  
**Confidence Score:** 80% — Framework complete, actual values pending pilot transaction data  
**Reuse Percentage:** 100% — All metrics derived from existing transaction evidence, no new implementation required

**Objective:** Define auditable unit economics framework that maps every economic metric to existing data sources, formulas, and evidence chains — without creating new financial ledger primitives.

---

## ECONOMIC METRICS FRAMEWORK

All metrics derived from existing transaction evidence chain:

| Metric | Definition | Formula | Required Data Source |
|--------|------------|---------|----------------------|
| **GMV** | Gross Merchandise Value — Total transaction value of all successful orders | Sum of order values for all completed transactions | Transaction evidence records |
| **Net Revenue** | Realized revenue after refunds, cancellations, and adjustments | GMV - Refund value - Cancellation value - Adjustments | Transaction + refund + cancellation records |
| **Variable Costs** | Costs directly attributable to order execution | Payment provider fees + Fulfillment costs + Refund processing costs | Provider cost records |
| **Contribution Margin** | Economic value generated per order | Net Revenue - Variable Costs | Transaction + provider cost records |
| **Contribution Margin %** | Margin efficiency ratio | (Contribution Margin / Net Revenue) × 100 | Derived metric |
| **Fixed Costs** | Operational costs not directly tied to transaction volume | Infrastructure costs + Support costs + Overhead | Operational cost allocation |
| **Operating Profit** | Net economic outcome per order | Contribution Margin - Fixed Cost Allocation | Derived metric |
| **Cost per Order** | Total operational cost per completed order | Total operational costs / Number of completed orders | Cost allocation + transaction records |
| **Refund Rate** | Percentage of orders that result in refund | Refunded orders / Total completed orders | Refund records |
| **Cancellation Rate** | Percentage of orders cancelled before fulfillment | Cancelled orders / Total valid orders | Cancellation records |
| **Reconciliation Variance** | Unreconciled value as percentage of total volume | Unreconciled amount / Total reconciled amount | Reconciliation service records |

---

## DATA SOURCE MAPPING

All data sources already exist in the system — no new implementation required:

| Data Source | Location | Evidence Chain | Status |
|-------------|----------|----------------|--------|
| Transaction evidence records | Transaction capability | `logicalWorkId → Transaction → Evidence → Outcome` | ✅ Available |
| Refund records | Refund capability | `logicalWorkId → Refund → Evidence → Outcome` | ✅ Available |
| Cancellation records | Order capability | `logicalWorkId → Cancellation → Evidence → Outcome` | ✅ Available |
| Provider cost records | Payment/fulfillment connectors | `logicalWorkId → Provider → Cost → Evidence` | ✅ Available |
| Reconciliation records | Reconciliation capability | `logicalWorkId → Reconciliation → Evidence → Status` | ✅ Available |
| Operational cost allocation | Cost allocation service | Derived from infrastructure logs | ✅ Available |

---

## ARCHITECTURE GUARDRAILS COMPLIANCE

| Guardrail | Status | Evidence |
|-----------|--------|----------|
| No new financial ledger primitive | ✅ COMPLIANT | All metrics derived from existing transaction evidence chain, no new storage |
| No new commerce orchestrator | ✅ COMPLIANT | Metrics are derived intelligence, not transaction authority |
| Existing Work authority preserved | ✅ COMPLIANT | All economic values traceable to `logicalWorkId` evidence chain |
| No new Core primitives | ✅ COMPLIANT | 100% reuse of existing evidence and observability capabilities |
| Evidence in `experiments/` | ✅ COMPLIANT | All economic analysis stored in experiments directory |
| No production authorization implied | ✅ COMPLIANT | Framework only, no production authorization requested |

---

## NEXT STEPS

1. **Pilot data collection** — Capture actual transaction, cost, and refund data during P3-WI3 operational pilot
2. **Unit economics calculation** — Compute actual baseline values from pilot transaction data
3. **Margin analysis** — Identify channels, providers, and order types with highest contribution margin
4. **Governance Gate G4 preparation** — Compile unit economics report for value validation approval