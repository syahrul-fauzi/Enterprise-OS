# Workspace Upstream — Architecture Boundary Decision

## FINAL VERDICT: DO_NOT_CREATE_workspace_upstream_directory

---

## Decision Date
2026-12-01 — UP-02 Architecture Boundary Decision

---

## Rationale

1.  **Existing capability already covers all upstream responsibilities**
    - `connector-ecosystem` capability is already active and implemented
    - All 6 upstream domain requirements map directly to existing extension points
    - No new directory structure required

2.  **Cost comparison**
    - New `workspace/upstream` directory: ~2000 lines new code, 0% reuse
    - Extend existing `connector-ecosystem`: ~420 lines new code, 86% reuse

3.  **No duplication**
    - Avoids parallel capability implementations
    - Single source of truth for all ecosystem interaction
    - Consistent evidence and governance pipeline

---

## Upstream Domain Coverage (all implemented)

| Domain | Implementation | File |
|---|---|---|
| Discovery | Centralized Discovery Registry | `discovery-registry.service.ts` |
| Evaluation | Multi-dimensional scoring | `evaluation-assurance.service.ts` |
| Conformance | Health monitoring | `conformance-evolution.service.ts` |
| Evolution | Ecosystem change feed | `conformance-evolution.service.ts` |
| Assurance | Evidence collection | `evaluation-assurance.service.ts` |
| Reconciliation | Recon baseline | UP-00_recon.json |

---

## Implementation Location

All upstream functionality lives under:
```
workspace/capabilities/connector-ecosystem/implementation/services/
├── discovery-registry.service.ts
├── evaluation-assurance.service.ts
└── conformance-evolution.service.ts
```

---

## This decision is LOCKED. No `workspace/upstream` directory will ever be created.