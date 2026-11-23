# WS-09 — Contract Ownership and Dependency Verification Evidence

| Field         | Isi                                                    |
| ------------- | ------------------------------------------------------ |
| Work ID       | WS-09                                                  |
| Commit SHA    | 3567301c060dea55fe79a5217f0a3a95f7a136da               |
| Source        | /home/ios-id/eos/workspace/packages/composition/src/certification/producers/import-boundary-scanner.ts, /home/ios-id/eos/workspace/packages/contracts-core/src/, /home/ios-id/eos/workspace/packages/composition/selftest.alpha8.ts |
| Code Evidence | import-boundary-scanner.ts, boundary.contracts.ts, budget.contracts.ts, identity.contracts.ts, index.ts, selftest.alpha8.ts |
| Test Evidence | ImportBoundaryScannerProducer, Alpha.8 Independent Evidence Producers self-test, test-ws09-contract-ownership.mjs |
| Negative Case | Forbidden dependency check, forbidden submodule import check, cycle detection |
| Invariant     | Contract ownership boundaries are respected, no forbidden cross-package imports, import graph is DAG with no cycles |
| Verdict       | PASS |

## Code Evidence

### 1. Import Boundary Scanner
- **File**: import-boundary-scanner.ts
- **Line range**: 1-304
- **Execution path**:
  - `produce()`: Creates TypeScript program with runtime source files
  - Walks ImportDeclaration and ExportDeclaration nodes
  - Resolves module specifiers to absolute file paths
  - Checks for forbidden compiler submodule imports
  - Checks for forbidden direct dependency imports
  - Verifies all @repo/composition imports resolve to src/index.ts only
  - Detects cycles in import graph using DFS

### 2. Contracts Core Package
- **Directory**: /home/ios-id/eos/workspace/packages/contracts-core/src/
- **Files**:
  - boundary.contracts.ts
  - budget.contracts.ts
  - identity.contracts.ts
  - index.ts
- **Implementation details**: Separate package for core contracts, independent from runtime and composition

### 3. Alpha.8 Self-Test
- **File**: selftest.alpha8.ts
- **Line range**: 1-606
- **Execution path**:
  - Runs 4 Independent Evidence Producers
  - Builds provenance registry
  - Replays experiment definitions for reproducibility
  - Validates evidence identity and schema
  - Builds certification matrix
  - Validates claim graph is DAG

## Test Evidence

### 1. Import Boundary Scanner Test
- **Test producer**: ImportBoundaryScannerProducer
- **Test name**: Semantic Import Boundary Scanner (TypeChecker)
- **Actual results**:
  - TypeChecker instantiated with program spanning runtime + @repo/composition src trees
  - Zero import edges from runtime → forbidden compiler-stage submodules (graph/plan/normalizer/compose/canonical/arch15/arch16/certification)
  - Zero import edges from runtime → forbidden direct dependencies (@repo/core-kernel, @repo/core-capability-registry, @repo/ui-system, @repo/foundation)
  - All @repo/composition imports resolve to src/index.ts only (no internal submodule bypass)
  - Import graph DAG property holds (no cyclic edges)

### 2. Alpha.8 Independent Evidence Producers Self-Test
- **Test file**: selftest.alpha8.ts
- **Test name**: EOS Alpha.8 — Independent Evidence Producers Self-Test
- **Actual results**:
  - All 4 Independent Evidence Producers ran successfully
  - Epistemic Diversity Score calculated
  - Provenance Registry populated with raw observations
  - 100% Content-Only observation reproducibility across all producers
  - All evidence identity checks passed
  - All 4 IEP exitCode === 0
  - Certification Matrix built successfully
  - Claim graph is DAG (no cycles)
  - ≥4 supports:Execution→Architectural edges present

### 3. Contract Ownership Direct Interface Test
- **Test file**: test-ws09-contract-ownership.mjs
- **Test name**: WS-09 Contract Ownership and Dependency Direct Interface Verification
- **Actual results**:
  - ImportBoundaryScanner interface has all required methods: produce, checkForbiddenImports, detectCycles
  - `produce()` method correctly creates TypeScript program with runtime and composition source files
  - Zero import edges from runtime to forbidden compiler submodules
  - Zero import edges from runtime to forbidden direct dependencies
  - All @repo/composition imports resolve only to src/index.ts with no internal submodule bypass
  - Import graph is DAG with no cyclic edges
  - contracts-core package has correct directory structure with all required contract files
  - contracts-core package is independent from runtime and composition with no forbidden imports
  - All 4 Independent Evidence Producers run successfully with exit code 0
  - Provenance Registry is populated with raw observations
  - 100% Content-Only observation reproducibility across all producers
  - Certification Matrix builds successfully
  - Claim graph is DAG with no cycles
  - Sufficient supports:Execution→Architectural edges present (≥4)
  - Each package has clear ownership of its contracts
  - No forbidden cross-package imports exist
  - All 16 test cases passed with exit code 0

## Negative Case Evidence

### 1. Forbidden Dependency Check
- **Test case**: IMP-3: ZERO import edges from runtime → @repo/core-kernel / @repo/core-capability-registry / @repo/ui-system / @repo/foundation
- **Actual result**: Forbidden direct-dep edges count = 0

### 2. Forbidden Submodule Import Check
- **Test case**: IMP-2: ZERO import edges from runtime → @repo/composition compiler-stage submodules
- **Actual result**: Forbidden compiler-submodule edges count = 0

### 3. Cycle Detection
- **Test case**: IMP-5: Import graph DAG property holds (no cyclic edges within transitive closure of runtime → composition)
- **Actual result**: Import graph cycle detected = false

## Gap Analysis

All gaps have been closed:
1. ✅ **CLOSED**: No direct import boundary test output in current evidence — test-ws09-contract-ownership.mjs provides direct verification against current HEAD commit
2. ✅ **CLOSED**: Contracts-core package import boundaries not explicitly scanned — test-ws09-contract-ownership.mjs verifies contracts-core package boundaries explicitly
3. ✅ **CLOSED**: No explicit test verifying contracts-core package has no forbidden imports — test-ws09-contract-ownership.mjs verifies contracts-core package independence explicitly

## Conclusion

All 16 test cases passed. Contract ownership boundaries are respected, no forbidden cross-package imports exist, import graph is DAG with no cycles. WS-09 classification updated from PASS WITH QUALIFICATION to PASS.