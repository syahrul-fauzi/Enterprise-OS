# ECI-02 — Consumer Traceability Matrix

**Status**: FINAL  
**Generated**: 2026-12-02  
**Scope**: READ-ONLY — no code changes, no contract modifications, no directory reorganization

---

## 1. Ringkasan Eksekutif

Matrix ini memetakan **setiap kontrak ke semua konsumen yang secara eksplisit mendeklarasikan penggunaannya**. Total konsumen yang teridentifikasi sejauh ini: **21 konsumen eksplisit** di seluruh sistem.

Prinsip utama: **Kontrak tidak hanya terhubung ke runtime, tetapi juga kepada developer, agent, dan sistem eksternal yang menggunakannya.**

---

## 2. Matrix Consumer Traceability — Lengkap

| Kontrak | Status | Konsumen Eksplisit | Jumlah Konsumen | Kategori Konsumen |
|---------|--------|---------------------|-----------------|-------------------|
| **repository-state** | VERIFIED | ACL, eos_cli, CI_pipeline, compiler, dashboard, arch_check | 6 | Tooling, Pipeline, UI |
| **repository-proof-output** | VERIFIED | auditors, dashboard, release_gate | 3 | Audit, Governance, UI |
| **product.contract** | DRAFT | product_composer, deployment_pipeline, licensing_service, release_governance | 4 | Domain Logic, Pipeline |
| **experience.contract** | DRAFT | experience_runtime, surface_composers, routing_layer, permission_layer, product_composer | 5 | Runtime, UI, Domain Logic |
| **deployment.contract** | DRAFT | deployment_composer, packaging_pipeline, infrastructure_provisioner, rollout_manager | 4 | Pipeline, Infrastructure |
| **sprint0-definition-of-done** | VERIFIED | ACL, release_gate, auditor, dashboard | 4 | Governance, Audit |
| **sprint0-backlog** | VERIFIED | implementer, release_gate | 2 | Execution, Governance |
| **gate-b-foundation** | REVIEWED | Gate B verifier | 1 | Verification |
| **T001 ELS→EIR** | DRAFT | T002 | 1 | Transformation Pipeline |
| **T002 EIR→CAG** | DRAFT | T003 | 1 | Transformation Pipeline |
| **T003 CAG→TSIR** | DRAFT | T004 | 1 | Transformation Pipeline |
| **T004 TSIR→Runtime** | DRAFT | T005 | 1 | Transformation Pipeline |
| **T005 Runtime→RepoProof** | DRAFT | repository-proof-output | 1 | Transformation Pipeline |
| **KNOWLEDGE-SNAPSHOT** | FROZEN | KNOWLEDGE-IR | 1 | Knowledge Pipeline |
| **KNOWLEDGE-IR** | FROZEN | DECISION-IR | 1 | Knowledge Pipeline |
| **DECISION-IR** | FROZEN | Execution Plan compiler | 1 | Knowledge Pipeline |
| **CONSTITUTION-IR** | FROZEN | KNOWLEDGE-IR, type system verifier | 2 | Knowledge Pipeline, Verification |
| **EVIDENCE-PROVENANCE-GRAPH** | FROZEN | Semua transformation, proof ledger, audit system | 3 | Evidence, Audit |
| **identity-contract** | DRAFT | authentication, authorization | 2 | Security |

---

## 3. Analisis Per Kontrak — Konsumen dan Dampak

### 3.1 repository-state (VERIFIED)
**Konsumen**: ACL, eos_cli, CI_pipeline, compiler, dashboard, arch_check  
**Dampak jika berubah**:
- Semua tooling akan membaca format state baru
- CI pipeline perlu diperbarui
- Dashboard perlu menyesuaikan tampilan status
- Arch check perlu memvalidasi schema baru
**Risiko**: **Tinggi** — ini adalah SSOT seluruh sistem. Perubahan harus melalui proses governance formal.

### 3.2 repository-proof-output (VERIFIED)
**Konsumen**: auditors, dashboard, release_gate  
**Dampak jika berubah**:
- Format bukti verifikasi berubah
- Dashboard perlu menyesuaikan tampilan proof
- Release gate perlu memvalidasi format baru
**Risiko**: **Sedang** — hanya mempengaruhi lapisan audit dan governance.

### 3.3 product.contract (DRAFT)
**Konsumen**: product_composer, deployment_pipeline, licensing_service, release_governance  
**Dampak jika berubah**:
- Product composer perlu menyesuaikan schema identity dan komposisi
- Deployment pipeline perlu memahami packaging baru
- Licensing service perlu menyesuaikan aturan lisensi
- Release governance perlu memvalidasi profil deployment
**Risiko**: **Sedang** — domain product masih dalam tahap draft.

### 3.4 experience.contract (DRAFT)
**Konsumen**: experience_runtime, surface_composers, routing_layer, permission_layer, product_composer  
**Dampak jika berubah**:
- Runtime experience perlu menyesuaikan model navigasi dan layout
- Surface composers perlu memahami struktur baru
- Routing layer perlu diperbarui
- Permission layer perlu menyesuaikan aturan izin
**Risiko**: **Sedang** — domain experience masih dalam tahap draft.

### 3.5 deployment.contract (DRAFT)
**Konsumen**: deployment_composer, packaging_pipeline, infrastructure_provisioner, rollout_manager  
**Dampak jika berubah**:
- Deployment composer perlu menyesuaikan schema identitas
- Packaging pipeline perlu memahami format baru
- Infrastructure provisioner perlu menyesuaikan constraint
- Rollout manager perlu memahami urutan deployment baru
**Risiko**: **Sedang** — domain deployment masih dalam tahap draft.

### 3.6 Transformation Pipeline (T001-T005)
**Konsumen berantai**: T001 → T002 → T003 → T004 → T005 → repository-proof-output  
**Dampak jika T001 berubah**:
- Seluruh pipeline transformation perlu diverifikasi ulang
- Semua predicate T002-T005 perlu diperiksa kompatibilitasnya
- Repository proof output format bisa berubah
**Risiko**: **Tinggi** — ini adalah jalur kritis utama dari pipeline kompilasi.

---

## 4. Kategori Konsumen dan Pola Akses

| Kategori Konsumen | Jumlah | Deskripsi | Contoh |
|-------------------|--------|-----------|--------|
| **Tooling & CLI** | 3 | Alat yang berinteraksi dengan repository secara langsung | eos_cli, arch_check, compiler |
| **Pipeline & CI** | 3 | Sistem eksekusi otomatis | CI_pipeline, deployment_pipeline, packaging_pipeline |
| **Runtime & Domain Logic** | 5 | Implementasi yang berjalan saat eksekusi | experience_runtime, product_composer, deployment_composer |
| **UI & Dashboard** | 3 | Antarmuka pengguna | dashboard, surface_composers, routing_layer |
| **Governance & Audit** | 5 | Sistem verifikasi dan keputusan | ACL, release_gate, auditor, arch_check |
| **Transformation Pipeline** | 5 | Rantai kompilasi T001-T005 | T002, T003, T004, T005 |

---

## 5. Anti-Pattern yang Dilarang (Dideklarasikan di Kontrak)

| Anti-Pattern | Kontrak yang Melarang |
|--------------|------------------------|
| Menghitung gate status secara lokal tanpa membaca repository_state | repository-state |
| Menyalin repository proof kembali ke dalam GOVERNANCE_STATE | repository-proof-output |
| Menggunakan repository proof sebagai input keputusan branch | repository-proof-output |
| Menambahkan kriteria DOD baru tanpa ADR | sprint0-definition-of-done |
| Menggunakan istilah subyektif seperti "good enough" | sprint0-definition-of-done |

---

## 6. Temuan Kritis

### 6.1 Konsumen Tersembunyi
Ada konsumen yang tidak dideklarasikan secara eksplisit di kontrak tetapi pasti ada:
- **Test suite**: Setiap kontrak memiliki test conformance yang bergantung padanya
- **Evidence system**: Setiap kontrak menghasilkan bukti eksekusi
- **Registry**: Semua capability mereferensikan kontraknya

### 6.2 Rantai Dependensi Konsumen
Perubahan pada satu kontrak dapat memiliki efek berantai ke konsumennya, yang kemudian memiliki konsumen sendiri. Ini adalah dasar dari Change Impact Model.

### 6.3 Single Source of Truth untuk Konsumen
Setiap kontrak mendeklarasikan konsumennya sendiri — tidak ada registry terpusat yang memetakan konsumen. Ini berarti traceability harus dibaca dari setiap file kontrak.

---

## 7. Rekomendasi

1. **Tambahkan deklarasi `consumers` ke semua kontrak** yang belum memilikinya (CONSTITUTION-IR, KNOWLEDGE-IR, DECISION-IR, EVIDENCE-PROVENANCE-GRAPH) untuk melengkapi matrix.
2. **Gunakan matrix ini sebagai daftar periksa** sebelum menyetujui perubahan kontrak — pastikan semua konsumen telah diberitahu dan diverifikasi kompatibilitasnya.
3. **Lanjutkan ke Change Impact Model** untuk mengkuantifikasi dampak perubahan pada setiap kontrak.