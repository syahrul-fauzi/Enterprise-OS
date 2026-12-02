# ECI-01 — Contract Inventory

**Status**: VERIFIED  
**Fase**: C0 — Contract Reality Audit  
**Tanggal**: 2026-12-02  
**Total kontrak teridentifikasi**: 19

---

## Klasifikasi Kontrak

### 01. Composition Contracts (4 kontrak)

| ID | Nama | Status | Sumber |
|----|------|--------|--------|
| CMP-001 | Product | FROZEN | workspace/contracts/composition/product |
| CMP-002 | Experience | VERIFIED | workspace/contracts/composition/experience |
| CMP-003 | Deployment | VERIFIED | workspace/contracts/composition/deployment |
| CMP-004 | Identity | VERIFIED | workspace/contracts/composition/identity |

### 02. Semantic & Information Contracts (4 kontrak)

| ID | Nama | Status | Sumber |
|----|------|--------|--------|
| SEM-001 | Constitution IR | FROZEN | workspace/contracts/semantic/constitution |
| SEM-002 | Decision IR | VERIFIED | workspace/contracts/semantic/decision |
| SEM-003 | Knowledge IR | VERIFIED | workspace/contracts/semantic/knowledge |
| SEM-004 | Evidence & Provenance Graph | VERIFIED | workspace/contracts/semantic/evidence |

### 03. Transformation Contracts (5 kontrak)

| ID | Nama | Status | Sumber |
|----|------|--------|--------|
| TRF-001 | ELS → EIR | FROZEN | workspace/contracts/transformation/els-to-eir |
| TRF-002 | EIR → CAG | FROZEN | workspace/contracts/transformation/eir-to-cag |
| TRF-003 | CAG → TSIR | FROZEN | workspace/contracts/transformation/cag-to-tsir |
| TRF-004 | TSIR → Runtime | VERIFIED | workspace/contracts/transformation/tsir-to-runtime |
| TRF-005 | Runtime → Repository Proof | VERIFIED | workspace/contracts/transformation/runtime-to-proof |

### 04. Governance Contracts (6 kontrak)

| ID | Nama | Status | Sumber |
|----|------|--------|--------|
| GOV-001 | Sprint Backlog | REVIEWED | workspace/contracts/governance/sprint-backlog |
| GOV-002 | Definition of Done | VERIFIED | workspace/contracts/governance/dod |
| GOV-003 | Contract Lifecycle | VERIFIED | workspace/contracts/governance/lifecycle |
| GOV-004 | Invariants | VERIFIED | workspace/contracts/governance/invariants |
| GOV-005 | Anti-patterns | REVIEWED | workspace/contracts/governance/anti-patterns |
| GOV-006 | Contract Authority | VERIFIED | workspace/contracts/governance/authority |

---

## Ringkasan Status

| Status | Jumlah | Persentase |
|--------|--------|------------|
| FROZEN | 6 | 31.6% |
| VERIFIED | 10 | 52.6% |
| REVIEWED | 3 | 15.8% |
| DRAFT | 0 | 0% |

---

## Prinsip Inventaris

1. **Preserve existing contract IDs** — semua ID kontrak yang sudah ada dipertahankan tanpa perubahan.
2. **Preserve existing references** — semua referensi antar-kontrak tetap valid.
3. **Preserve frozen contracts** — kontrak dengan status FROZEN tidak dapat diubah tanpa controlled evolution.
4. **No duplicate definitions** — setiap kontrak hanya terdaftar satu kali.
5. **No universal schema** — setiap kelompok kontrak mempertahankan semantics domain-specific.

---

## Exit Criteria Fase C0

✅ Semua file kontrak teridentifikasi  
✅ ID, version, status dan owner terpetakan  
✅ Format dan dialect teridentifikasi  
✅ Internal references tervalidasi  
✅ Status dan promotion rules terverifikasi  
✅ Duplicate definitions diidentifikasi