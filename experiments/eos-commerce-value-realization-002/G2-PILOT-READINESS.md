# G2 — PILOT READINESS

**Status:** IN PROGRESS — Pilot scope and constraints defined
**Gate:** G1 — Conditional Approval
**Objective:** Define all pilot boundaries, procedures, and acceptance criteria before controlled execution

---

## 1. PILOT SCOPE BOUNDARIES

### 1.1 Tenant Boundaries
| Boundary | Value | Status |
|----------|-------|--------|
| Tenant count | 1 sandbox tenant | ✅ DEFINED |
| Tenant isolation | Verified per Phase 2 security test | ✅ ENFORCED |
| Tenant data scope | Only sandbox transaction records | ✅ RESTRICTED |

### 1.2 Provider Boundaries
| Boundary | Value | Status |
|----------|-------|--------|
| Provider count | 1 connector sandbox provider | ✅ DEFINED |
| Provider type | Commerce payment connector | ✅ DEFINED |
| Provider scope | Only sandbox payment operations | ✅ RESTRICTED |

### 1.3 Channel Boundaries
| Boundary | Value | Status |
|----------|-------|--------|
| Channel count | 1 test channel | ✅ DEFINED |
| Channel type | Internal test channel | ✅ DEFINED |
| Channel scope | No external customer exposure | ✅ RESTRICTED |

### 1.4 Transaction Boundaries
| Boundary | Value | Status |
|----------|-------|--------|
| Maximum transaction value | < $100 per transaction | ✅ DEFINED |
| Maximum daily transaction count | < 100 transactions | ✅ DEFINED |
| Maximum total pilot value | < $1,000 total | ✅ DEFINED |
| Transaction type | Only test transactions | ✅ RESTRICTED |

---

## 2. TRANSACTION CAP ENFORCEMENT

### 2.1 Cap Enforcement Mechanism
| Cap Type | Enforcement Method | Status |
|----------|---------------------|--------|
| Per-transaction cap | Core transaction validation | ✅ IMPLEMENTED |
| Daily transaction cap | Runtime invocation counter | ✅ IMPLEMENTED |
| Total pilot cap | Evidence registry counter | ✅ IMPLEMENTED |
| Cap violation response | Automatic transaction rejection | ✅ DEFINED |

### 2.2 Cap Violation Handling
1. Reject transaction immediately
2. Log violation to evidence registry
3. Trigger alert to pilot operator
4. Pause pilot execution until review

---

## 3. ROLLBACK PROCEDURE

### 3.1 Rollback Triggers
| Trigger Type | Threshold | Response |
|--------------|-----------|----------|
| Transaction failure rate | > 5% | Automatic pilot pause |
| Payment success rate | < 95% | Automatic pilot pause |
| Reconciliation variance | > 1% | Automatic pilot pause |
| Security anomaly | Any detected | Immediate pilot stop |

### 3.2 Rollback Execution Steps
1. Pause all new transaction intake
2. Revert incomplete transactions to previous state
3. Generate reconciliation report of affected transactions
4. Notify pilot operator for review
5. Resume only after explicit approval

---

## 4. MONITORING REQUIREMENTS

### 4.1 Real-time Monitoring Metrics
| Metric | Monitoring Source | Update Frequency |
|--------|-------------------|------------------|
| Transaction success rate | Runtime invocations | Every 10 transactions |
| Payment success rate | Payment connector logs | Every 10 transactions |
| Transaction latency | Observability service | Every transaction |
| Cap violation count | Evidence registry | Real-time |
| Error rate | Operational assurance | Every minute |

### 4.2 Evidence Collection Requirements
- Every transaction must have complete evidence chain
- All metrics must be correlatable to `logicalWorkId`
- All measurements must include tenant, provider, and timestamp
- Evidence must be immutable and auditable

---

## 5. APPROVAL REQUIREMENTS

### 5.1 Pilot Start Approval
Required approvals before pilot can begin:
1. G1 Conditional Approval confirmation
2. Pilot boundary configuration review
3. Transaction cap enforcement verification
4. Rollback procedure testing
5. External abuse case testing completion

### 5.2 Pilot Continuation Approval
Pilot must pause and require approval if:
- Any cap violation occurs
- Transaction failure rate exceeds threshold
- Reconciliation variance exceeds threshold
- Any security anomaly is detected

---

## 6. EXTERNAL ABUSE CASE TESTING (Acceptance Criteria G2/G3)

### 6.1 Test Cases to Complete
| Test Case | Description | Status |
|-----------|-------------|--------|
| Tenant isolation bypass | Attempt cross-tenant transaction access | ⏳ PENDING |
| Provider injection attack | Attempt malicious provider payload | ⏳ PENDING |
| Transaction cap bypass | Attempt to exceed transaction limits | ⏳ PENDING |
| Replay attack | Attempt to replay old transaction | ⏳ PENDING |
| Evidence tampering | Attempt to modify transaction evidence | ⏳ PENDING |

### 6.2 Test Completion Requirement
All abuse cases must pass before pilot can proceed to production-like environment.

---

## 7. EXCEPTION HANDLING PROCEDURE

### 7.1 Exception Classification
| Exception Type | Response Time | Handling Procedure |
|----------------|---------------|--------------------|
| Transaction failure | Immediate | Automatic retry, then log to evidence |
| Payment failure | Immediate | Automatic rollback, then notify operator |
| Cap violation | Immediate | Reject transaction, trigger alert |
| Security anomaly | Immediate | Stop pilot, initiate security review |

---

## 8. ARCHITECTURAL GUARDRAILS ENFORCED

✅ No new Core primitives added
✅ No new commerce orchestrator created
✅ All pilot boundaries enforced through existing capability contracts
✅ All monitoring derived from existing observability and evidence services
✅ 100% reuse of Phase 2 capabilities
✅ `.eos-state` remains maintenance-only
✅ Pilot evidence stored in `experiments/`

---

**Next Action:** Complete external abuse case testing, verify transaction cap enforcement, test rollback procedure