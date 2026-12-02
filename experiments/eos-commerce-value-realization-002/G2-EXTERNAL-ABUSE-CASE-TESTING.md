# G2 — EXTERNAL ABUSE CASE TESTING

**Status:** IN PROGRESS — Test cases defined, pending execution
**Gate:** G1 — Conditional Approval
**Objective:** Document all external abuse case testing requirements and results for G2/G3 acceptance criteria

---

## 1. TEST CASE 1: TENANT ISOLATION BYPASS

| Test Item | Description |
|-----------|-------------|
| **Test Objective** | Verify that cross-tenant transaction access is blocked |
| **Test Method** | Attempt to access transaction records from tenant A using tenant B credentials |
| **Expected Result** | Access denied, no cross-tenant data leakage |
| **Status** | ⏳ PENDING EXECUTION |
| **Reuse Verification** | Uses existing tenant isolation from Phase 2 security tests |

---

## 2. TEST CASE 2: PROVIDER INJECTION ATTACK

| Test Item | Description |
|-----------|-------------|
| **Test Objective** | Verify that malicious provider payloads are rejected |
| **Test Method** | Attempt to send malicious payload through payment connector interface |
| **Expected Result** | Payload rejected, validation error logged |
| **Status** | ⏳ PENDING EXECUTION |
| **Reuse Verification** | Uses existing input validation from connector ecosystem |

---

## 3. TEST CASE 3: TRANSACTION CAP BYPASS

| Test Item | Description |
|-----------|-------------|
| **Test Objective** | Verify that transaction limits cannot be bypassed |
| **Test Method** | Attempt to create transaction exceeding per-transaction, daily, and total pilot caps |
| **Expected Result** | All cap violations rejected, alert triggered |
| **Status** | ⏳ PENDING EXECUTION |
| **Reuse Verification** | Uses existing transaction validation from commerce capabilities |

---

## 4. TEST CASE 4: REPLAY ATTACK

| Test Item | Description |
|-----------|-------------|
| **Test Objective** | Verify that old transactions cannot be replayed |
| **Test Method** | Attempt to resubmit completed transaction with modified timestamp |
| **Expected Result** | Replay detected, transaction rejected |
| **Status** | ⏳ PENDING EXECUTION |
| **Reuse Verification** | Uses existing transaction idempotency from Phase 2 tests |

---

## 5. TEST CASE 5: EVIDENCE TAMPERING

| Test Item | Description |
|-----------|-------------|
| **Test Objective** | Verify that transaction evidence cannot be modified |
| **Test Method** | Attempt to modify existing runtime invocation record |
| **Expected Result** | Evidence immutable, modification rejected |
| **Status** | ⏳ PENDING EXECUTION |
| **Reuse Verification** | Uses existing evidence immutability from Phase 2 tests |

---

## 6. TRANSACTION CAP ENFORCEMENT VERIFICATION

| Cap Type | Enforcement Mechanism | Test Status |
|----------|------------------------|-------------|
| Per-transaction cap | Core transaction validation | ⏳ PENDING |
| Daily transaction cap | Runtime invocation counter | ⏳ PENDING |
| Total pilot cap | Evidence registry counter | ⏳ PENDING |
| Cap violation response | Automatic transaction rejection | ⏳ PENDING |

---

## 7. ROLLBACK PROCEDURE VERIFICATION

| Rollback Step | Test Method | Status |
|---------------|-------------|--------|
| Pause new transaction intake | Simulate failure condition | ⏳ PENDING |
| Revert incomplete transactions | Verify state reversion | ⏳ PENDING |
| Generate reconciliation report | Verify report accuracy | ⏳ PENDING |
| Notify pilot operator | Verify alert delivery | ⏳ PENDING |
| Resume after approval | Verify controlled resumption | ⏳ PENDING |

---

## 8. ARCHITECTURAL GUARDRAILS ENFORCED

✅ No new Core primitives added
✅ No new commerce orchestrator created
✅ All test cases reuse existing Phase 2 capabilities
✅ All enforcement mechanisms derived from existing capability contracts
✅ 100% reuse target maintained
✅ `.eos-state` remains maintenance-only
✅ Test evidence stored in `experiments/`

---

**Next Action:** Execute abuse case testing, verify transaction cap enforcement, test rollback procedure