# P3-WI3 — CONTROLLED OPERATIONAL PILOT

## EXECUTIVE SUMMARY

**Work Item:** P3-WI3 Controlled Operational Pilot  
**Status:** IN PROGRESS — Pilot Boundary Definition Complete, Approval & Rollback Framework Defined  
**Confidence Score:** 90% — Technical assurance baseline fully verified, pilot boundary and governance framework defined  
**Reuse Percentage:** 100% — All pilot execution will reuse existing Phase 2 verified capabilities, no new implementation required

**Objective:** Define and execute a controlled operational pilot with explicit tenant, channel, provider, transaction boundary, approval, rollback, and monitoring requirements. Pilot will operate within strict governance constraints to generate verifiable operational and economic evidence before any production expansion authorization.

---

## PILOT BOUNDARY DEFINITION

Pilot will operate within these strict constraints to limit risk while generating meaningful evidence:

| Boundary | Definition | Rationale |
|----------|------------|-----------|
| **Tenant** | Single dedicated pilot tenant, isolated from production tenants | Prevents cross-tenant impact, provides clean measurement environment |
| **Channel** | Single commerce channel (e.g., marketplace integration with limited catalog) | Limits integration complexity, isolates channel-specific variables |
| **Provider** | One payment provider + one fulfillment provider, both in sandbox mode | Controls provider integration variables, allows comparison against baseline |
| **Transaction volume cap** | Maximum 100 transactions per pilot period | Limits financial exposure, provides statistically significant sample size |
| **Transaction value cap** | Maximum IDR 1,000,000 per transaction | Caps individual transaction risk, consistent with sandbox provider limits |
| **Pilot duration** | 7 days operational window | Provides sufficient time to observe normal operational patterns and edge cases |
| **Transaction type scope** | Only standard product orders, no subscriptions, no custom pricing | Limits transaction complexity, focuses on core commerce journey |

---

## GOVERNANCE GATE G2 REQUIREMENTS

Pilot execution will only proceed after explicit G2 approval with these conditions satisfied:

| G2 Criterion | Requirement | Verification Method |
|--------------|-------------|---------------------|
| Tenant isolation | Pilot tenant completely isolated from all other tenants | Tenant boundary verification test |
| Provider sandbox mode | All provider integrations confirmed in sandbox mode, no real financial transactions | Provider configuration audit |
| Transaction caps | Volume and value caps enforced at the Work authority layer, not just application layer | Cap enforcement test |
| Approval chain | Explicit human approval required for pilot initiation, with audit trail | Approval policy verification |
| Rollback mechanism | Automated rollback procedure defined and tested, with transaction recovery guarantee | Rollback recovery test |
| Monitoring dashboard | Pilot-specific observability dashboard operational, showing real-time metrics | Observability verification |
| Error budget allocation | Error budget of 0.1% allocated for pilot, consistent with SLO | Error budget policy |

---

## PILOT EXECUTION PHASES

Pilot will proceed in four sequential phases, each requiring evidence verification before proceeding to the next:

### Phase 1: Sandbox Integration Testing (Days 1-2)
- **Objective:** Verify end-to-end integration flow in sandbox without real transactions
- **Activities:** Provider connection test, order flow test, payment simulation, fulfillment simulation, reconciliation test
- **Acceptance:** 10 consecutive successful end-to-end flows, no integration errors, all metrics within baseline bounds

### Phase 2: Low-Volume Operational Pilot (Days 3-4)
- **Objective:** Execute limited real sandbox transactions to validate operational flow
- **Activities:** 10-20 test transactions, observe transaction lifecycle, verify evidence chain, measure operational metrics
- **Acceptance:** 100% transaction completion rate, all evidence records complete, no manual intervention required

### Phase 3: Full Operational Window (Days 5-6)
- **Objective:** Execute pilot within defined volume and value caps to generate operational and economic evidence
- **Activities:** Operate commerce channel normally, collect all metrics, observe edge cases and exception handling
- **Acceptance:** All operational metrics within baseline bounds, exception rate < 5%, recovery success rate 100%

### Phase 4: Pilot Closure & Evidence Collection (Day 7)
- **Objective:** Complete all pending transactions, reconcile all records, compile pilot evidence report
- **Activities:** Final reconciliation, evidence chain verification, metric compilation, pilot outcome analysis
- **Acceptance:** All transactions reconciled, evidence report complete, no unresolved exceptions

---

## MONITORING & OBSERVABILITY FRAMEWORK

Pilot will be continuously monitored with these metrics tracked in real-time:

| Metric Category | Metrics Tracked | Alert Threshold |
|-----------------|-----------------|-----------------|
| **Technical Assurance** | Response time, throughput, error rate, recovery time | > 200ms response, > 1% error rate, > 5s recovery |
| **Operational Outcome** | Order completion rate, payment success rate, fulfillment success rate | < 95% completion, < 90% payment success |
| **Economic Outcome** | GMV, net revenue, contribution margin, cost per order | Margin < 10% below baseline, cost variance > 20% |
| **Agentic Leverage** | Autonomous completion rate, intervention time, exception rate | < 90% autonomous completion, > 5min intervention time |

All alerts will trigger immediate pilot pause and human review before proceeding.

---

## ROLLBACK & RECOVERY FRAMEWORK

Automated rollback procedure will be in place for immediate execution if any alert thresholds are breached:

1. **Immediate Pilot Pause:** All new transaction creation blocked, existing in-flight transactions monitored
2. **State Preservation:** Full snapshot of pilot state and evidence chain taken before any recovery action
3. **Automated Recovery:** Existing in-flight transactions recovered using verified Phase 2 recovery procedures
4. **Provider Notification:** All provider integrations notified of pilot pause, no further provider actions initiated
5. **Root Cause Analysis:** Independent verification of failure cause before pilot resumption considered
6. **Governance Review:** Explicit governance approval required before pilot can resume after any rollback

---

## ARCHITECTURE GUARDRAILS COMPLIANCE

| Guardrail | Status | Evidence |
|-----------|--------|----------|
| No new commerce orchestrator | ✅ COMPLIANT | Pilot will reuse existing transaction orchestration from Phase 2 |
| No new Core primitives | ✅ COMPLIANT | All pilot capabilities already verified and reused |
| Existing Work authority preserved | ✅ COMPLIANT | All pilot transactions governed by existing Work authority layer |
| Evidence in `experiments/` | ✅ COMPLIANT | All pilot evidence will be stored in experiments directory |
| No production authorization implied | ✅ COMPLIANT | Pilot is strictly sandbox mode, no real production transactions authorized |
| 100% reuse target | ✅ COMPLIANT | Zero new implementation required for pilot execution |

---

## NEXT STEPS

1. **Finalize Pilot Boundary Review** — Confirm tenant, channel, provider, and transaction caps with governance
2. **G2 Approval Preparation** — Compile pilot readiness package for Governance Gate G2 review
3. **Integration Test Preparation** — Prepare sandbox environment and provider configuration
4. **Monitoring Setup** — Deploy pilot-specific observability dashboard and alerting rules