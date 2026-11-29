# P3-WI4 — HUMAN & AGENT LEVERAGE

## EXECUTIVE SUMMARY

**Work Item:** P3-WI4 Human & Agent Leverage  
**Status:** IN PROGRESS — Metrics Framework Defined, Data Source Mapping Complete  
**Confidence Score:** 80% — Framework complete, actual values pending pilot observation  
**Reuse Percentage:** 100% — All metrics derived from existing transaction and intervention evidence, no new implementation required

**Objective:** Define auditable agentic leverage framework that measures the ratio between autonomous execution and human oversight — while preserving EOS authority boundaries and approval requirements.

---

## AGENTIC LEVERAGE METRICS FRAMEWORK

All metrics derived from existing transaction and intervention evidence chain:

| Metric | Definition | Formula | Required Data Source |
|--------|------------|---------|----------------------|
| **Autonomous Completion Rate** | Percentage of Work reaching authorized outcome without human intervention | Autonomously completed Work / Total eligible Work | Transaction + intervention logs |
| **Human Intervention Time** | Average human time required to resolve one transaction exception | Total human intervention time / Number of intervention cases | Operational logs |
| **Exception Resolution Time** | Time from exception detection to verified outcome | Outcome timestamp - Detection timestamp | Exception logs |
| **Agent Decision Quality** | Percentage of agent-proposed decisions that are approved without modification | Approved without modification / Total agent proposals | Decision + approval logs |
| **Human Escalation Rate** | Percentage of Work requiring human review or approval | Escalated Work / Total eligible Work | Escalation logs |
| **Evidence Completeness** | Percentage of transactions with complete audit trail for audit/reconciliation | Complete evidence transactions / Total transactions | Audit trail logs |
| **Cost per Successful Work** | Total cost (computational + provider + operational) per successful Work | Total operational costs / Number of successful Work | Cost + transaction logs |
| **Recovery Automation Rate** | Percentage of recoverable failures resolved automatically without human intervention | Automatically recovered failures / Total recoverable failures | Recovery logs |

---

## AUTHORITY BOUNDARY ENFORCEMENT

Critical invariant: Agent leverage must never override EOS authority boundaries:

| Authority Category | Agent Permission | Human Required |
|--------------------|------------------|----------------|
| Low-risk routine transactions | Propose, execute within defined authority | Only for exception conditions |
| Medium-risk transactions | Propose, require human approval before execution | Required for final authorization |
| High-risk transactions | Provide analysis only, no execution authority | Full human authorization required |
| Financial decisions above threshold | Provide analysis and recommendation | Explicit human approval required |
| Policy changes or rule modifications | Provide analysis only | Governance approval required |

---

## DATA SOURCE MAPPING

All data sources already exist in the system — no new implementation required:

| Data Source | Location | Evidence Chain | Status |
|-------------|----------|----------------|--------|
| Transaction logs | Transaction capability | `logicalWorkId → Stage → Outcome` | ✅ Available |
| Intervention logs | Operational logging | `logicalWorkId → Intervention → Agent/Human` | ✅ Available |
| Exception logs | Error handling capability | `logicalWorkId → Exception → Detection → Resolution` | ✅ Available |
| Decision logs | Agent execution capability | `logicalWorkId → Proposal → Approval → Outcome` | ✅ Available |
| Escalation logs | Authorization service | `logicalWorkId → Escalation → Authority → Outcome` | ✅ Available |
| Audit trail records | Observability capability | `logicalWorkId → Evidence → Correlation Chain` | ✅ Available |

---

## ARCHITECTURE GUARDRAILS COMPLIANCE

| Guardrail | Status | Evidence |
|-----------|--------|----------|
| No new agent execution layer | ✅ COMPLIANT | All metrics derived from existing agent runtime evidence |
| Authority boundaries preserved | ✅ COMPLIANT | Agent permission matrix explicitly defined, no authority override |
| Human oversight required for high-risk decisions | ✅ COMPLIANT | Escalation rate metric tracks human review requirements |
| No new Core primitives | ✅ COMPLIANT | 100% reuse of existing authorization and observability capabilities |
| Evidence in `experiments/` | ✅ COMPLIANT | All leverage analysis stored in experiments directory |
| No production authorization implied | ✅ COMPLIANT | Framework only, no production authorization requested |

---

## NEXT STEPS

1. **Pilot observation** — Capture actual intervention, escalation, and decision data during P3-WI3 operational pilot
2. **Leverage calculation** — Compute actual baseline values from pilot observation data
3. **Authority boundary validation** — Verify that agent execution respects all defined authority boundaries
4. **Governance Gate G4 preparation** — Compile leverage report for value validation approval