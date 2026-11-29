# Evidence Registry Operational Governance

**Capability:** evidence-registry  
**Version:** 0.1.0  
**Owner:** governance-domain  
**Last Updated:** 2026-11-28

---

## 1. Operational Ownership

### Declared Owner
- **Domain:** governance-domain
- **Source:** capability.yaml
- **Status:** CONFIRMED

### Delegated Authority
- **Operational Owner:** governance-domain
- **Rollback Owner:** engineering (implementation team)
- **Escalation Owner:** governance-domain lead
- **Status:** REQUIRES FORMALIZATION (to be completed through operational review process)

---

## 2. Weekly Review Process

### Schedule
- **Frequency:** Weekly (every 7 days)
- **Responsible:** governance-domain
- **Participants:** operational owner, engineering representative, observability lead

### Review Agenda
1. Reliability metrics review (success rate, latency, availability)
2. Adoption metrics review (active consumers, repeat usage, sustained usage)
3. Evidence value metrics review (completeness, traceability, reported value)
4. Incident and escalation status
5. Capacity and resource utilization
6. Next week operational priorities

### Review Output
- Weekly operational status report
- Action items with owners and deadlines
- Escalation decisions if required
- Observation window continuation confirmation

---

## 3. Escalation Process

### Severity Levels
| Severity | Description | Response Time | Escalation Path |
|----------|-------------|---------------|-----------------|
| **P1** | Registry unavailable, data loss, tenant isolation breach | Immediate | Operational owner → Engineering → Governance lead |
| **P2** | Degraded performance, elevated error rates | < 1 hour | Operational owner → Engineering |
| **P3** | Minor issues, cosmetic problems, documentation gaps | Next business day | Operational owner |

### Escalation Triggers
- Success rate < 99% for 15 consecutive minutes
- P95 latency > 500ms for 30 consecutive minutes
- Tenant isolation verification failure
- Evidence integrity verification failure
- Unplanned capacity utilization > 80%

---

## 4. Rollback Process

### Rollback Owner
- **Responsible:** engineering implementation team
- **Authorization:** Requires explicit approval from governance-domain

### Rollback Conditions
- Post-deployment success rate < 95%
- Persistence verification failure
- Tenant isolation breach
- Evidence immutability violation

### Rollback Procedure
1. Trigger rollback decision through escalation process
2. Restore previous known-good version
3. Verify persistence and integrity after rollback
4. Notify all consumers of rollback
5. Document root cause and corrective actions
6. Schedule post-mortem review within 3 business days

---

## 5. Capacity Planning

### Current Capacity
- **Engineering ceiling:** 10 hours/week
- **Current utilization:** ~2 hours/week (observation only)
- **Available headroom:** 8 hours/week

### Capacity Thresholds
- **Warning:** > 70% of ceiling utilized
- **Critical:** > 90% of ceiling utilized
- **Action:** Require additional capacity approval from governance-domain

---

## 6. Observation Window

### Current Status
- **Start date:** 2026-11-28
- **Duration:** 28 days
- **Mode:** observe-only (no code changes, no deployment changes)

### Observation Objectives
1. Establish read operation availability baseline
2. Identify sustained consumers (require > 28 days of consistent usage)
3. Collect reported value metrics from consumer feedback
4. Monitor latency and success rate trends
5. Verify integrity and isolation over extended period

---

## 7. Prohibited Changes

The following changes are NOT authorized during the observation window:
- Capability creation of any kind
- Core/primitive modifications
- `.eos-state` mutations
- Adoption forcing to 17 canonical products
- SLO target adjustment without additional evidence
- Schema migration
- New feature deployment

---

## 8. Authorized Activities

The following activities are explicitly authorized:
- Reliability baseline monitoring continuation
- Sustainable adoption observation continuation
- Evidence value attribution data collection
- Operational governance documentation and formalization
- Incident response and rollback (if required)

---

## 9. Acceptance Gates Status

| Gate | Status | Description |
|------|--------|-------------|
| ER_G1 | ✅ PASS | 17 canonical products consistent with AV-06 |
| ER_G2 | ✅ PASS | 11 current adopters traceable to runtime evidence |
| ER_G3 | ⚠️ PARTIAL | Operations have identity/timestamp/outcome, some missing reference |
| ER_G4 | ✅ PASS | Read/write availability denominators clear |
| ER_G5 | ✅ PASS | Integrity/isolation verified through persistence tests |
| ER_G6 | ✅ PASS | Baseline success rate exceeds 99% |
| ER_G7 | ✅ PASS | Ownership declared as governance-domain |
| ER_G8 | ⚠️ PARTIAL | Capacity/rollback owner exists, formal documentation pending |
| ER_G9 | ⏳ PENDING | Weekly review process not yet formally documented |

---

## 10. Next Actions

1. Continue runtime observation window for 28 days
2. Formalize delegated authority through first weekly review
3. Collect user feedback for reported value metrics
4. Monitor read operation availability as additional evidence accumulates
5. Maintain governance-domain ownership declaration unchanged