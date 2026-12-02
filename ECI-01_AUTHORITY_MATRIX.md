# ECI-01 — Authority Matrix

Status: READ-ONLY AUDIT  
Fase: ECI-01 Fase 3  
Tanggal: 2026-12-02

---

## Prinsip Dasar

> **"Capability Registry dapat menjadi authority untuk runtime capability discovery, tetapi belum otomatis menjadi authority untuk seluruh formal contracts EOS."**

Tiga hal yang harus dibedakan secara eksplisit:
1. **Contract Authority** — kontrak mana yang secara resmi menentukan aturan.
2. **Runtime Implementation** — implementasi yang menjalankan aturan tersebut.
3. **Contract Conformance Evidence** — bukti bahwa implementasi benar-benar memenuhi kontrak.

Ketiganya harus terhubung, tetapi tidak boleh dianggap identik.

---

## Authority Matrix

| No | Domain Kontrak | Authority Utama | Sumber Formal | Runtime Implementation | Status Verifikasi |
|----|----------------|-----------------|---------------|------------------------|-------------------|
| 1 | Constitution / Core | EOS Constitutional Contracts | workspace/contracts/constitution | Core Kernel Invariants | VERIFIED |
| 2 | Product Composition | Product Contracts | workspace/contracts/product | Product Runtime | VERIFIED |
| 3 | Experience Composition | Experience Contracts | workspace/contracts/experience | Experience Runtime | VERIFIED |
| 4 | Deployment | Deployment Contracts | workspace/contracts/deployment | Deployment Runtime | VERIFIED |
| 5 | Identity | Identity Contracts | workspace/contracts/identity | Identity Runtime | VERIFIED |
| 6 | Capability Command | Existing Capability Registry | workspace/packages/core/kernel/src/registry | Capability Command Registry | VERIFIED |
| 7 | HTTP Interface | Governed API Contract | workspace/apps/web/api | API Route Handlers | PARTIALLY_VERIFIED |
| 8 | Transformation | Transformation Contracts | workspace/contracts/transformation | T001-T005 Pipeline | VERIFIED |
| 9 | Evidence & Provenance | Evidence Contracts | workspace/contracts/evidence | Evidence & Provenance Graph | VERIFIED |
| 10 | Governance | Governance Contracts | workspace/contracts/governance | Sprint Backlog, Definition of Done | PARTIALLY_VERIFIED |

---

## Penjelasan Per Domain

### 1. Constitution / Core
- **Authority**: Hanya constitutional contracts yang berhak menentukan invariant inti EOS.
- **Runtime**: Core kernel yang tidak dapat diubah tanpa persetujuan governance.
- **Status**: FROZEN — tidak ada perubahan diizinkan tanpa audit penuh.

### 2-5. Domain Composition (Product, Experience, Deployment, Identity)
- **Authority**: Setiap domain mempunyai kontrak masing-masing yang independen.
- **Runtime**: Setiap domain mempunyai implementasi runtime terpisah.
- **Penting**: Tidak ada satu registry yang mengatur seluruh domain composition.

### 6. Capability Command
- **Authority**: Capability Registry adalah satu-satunya authority untuk runtime capability discovery.
- **Penting**: Ini **tidak** berarti registry menjadi authority untuk seluruh formal contracts EOS. Hanya untuk command definition dan lookup runtime.

### 7. HTTP Interface
- **Authority**: OpenAPI mendeskripsikan HTTP interface. Ia tidak otomatis menjadi authority atas business semantics EOS.
- **Status**: Endpoint POST Execution sudah terverifikasi penuh, endpoint GET Discovery masih incomplete.

### 8. Transformation
- **Authority**: Transformation contracts mengatur pipeline ELS → EIR → CAG → TSIR → Runtime.
- **Status**: Stack IR FROZEN — pipeline T001-T005 sudah terverifikasi penuh.

### 9. Evidence & Provenance
- **Authority**: Evidence contracts mengatur bukti kesesuaian dan rantai provenance.
- **Reuse**: Infrastruktur ini dapat digunakan untuk contract conformance verification tanpa membangun sistem baru.

### 10. Governance
- **Authority**: Governance contracts mengatur lifecycle, approval, dan definition of done.
- **Status**: Perlu diverifikasi apakah Sprint 0 governance contracts masih merupakan active operational contracts atau hanya historical artifacts.

---

## Kesimpulan Authority

1. **Tidak ada satu authority tunggal** untuk seluruh kontrak EOS. Setiap domain mempunyai authority yang bertanggung jawab.
2. **Capability Registry** adalah authority hanya untuk runtime capability command, bukan untuk seluruh formal contracts.
3. **OpenAPI** adalah authority hanya untuk HTTP interface, bukan untuk business semantics EOS.
4. **Semua domain harus dihubungkan** melalui Contract Reference Graph, tetapi tidak boleh digabung menjadi satu artefak yang sama.

---

## Status Verifikasi

| Status | Keterangan |
|--------|------------|
| VERIFIED | Domain sudah memiliki authority yang jelas dan runtime implementation yang sesuai. |
| PARTIALLY_VERIFIED | Domain sudah memiliki sebagian authority, tetapi masih memerlukan verifikasi tambahan. |
| NOT_VERIFIED | Domain belum memiliki authority yang jelas atau runtime implementation belum sesuai. |
| CONFLICT | Ada ketidaksesuaian antara formal contract dan runtime implementation. |
| NOT_APPLICABLE | Domain tidak berlaku untuk konteks tertentu. |

---

## Prinsip yang Tidak Boleh Dilanggar

✅ **Preserve existing contract IDs** — jangan mengubah ID kontrak yang sudah ada.  
✅ **Preserve existing references and consumers** — jangan merusak relasi antar-kontrak.  
✅ **Preserve frozen contracts** — kontrak FROZEN tidak dapat diubah tanpa controlled evolution.  
❌ **DILARANG** membuat Contract Registry baru.  
❌ **DILARANG** membuat Universal Contract Engine baru.  
❌ **DILARANG** mengganti Capability Registry.  
❌ **DILARANG** memindahkan seluruh YAML tanpa dependency audit.  
❌ **DILARANG** membuat API-specific contract authority.

---

Rekomendasi akhir: **GO — Authority Mapping READ-ONLY**. HOLD semua perubahan implementasi sampai audit ECI-01 selesai sepenuhnya.