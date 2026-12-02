# ECI-02 — Change Impact Model

**Status**: FINAL  
**Generated**: 2026-12-02  
**Scope**: READ-ONLY — no code changes, no contract modifications, no directory reorganization

---

## 1. Ringkasan Eksekutif

Model ini menjawab satu pertanyaan kritis: **Jika sebuah kontrak berubah, apa saja yang akan terdampak, dan seberapa besar dampaknya?**

Setiap perubahan kontrak akan melalui 6 tahap analisis dampak:
1. Identifikasi kontrak dan versi yang berubah
2. Temukan semua kontrak lain yang mereferensikannya
3. Identifikasi runtime implementation terkait
4. Identifikasi test dan evidence yang terdampak
5. Identifikasi API, SDK, dan konsumen yang perlu diperiksa
6. Hasilkan impact assessment sebelum perubahan disetujui

---

## 2. Tingkat Dampak Per Kontrak

| Kontrak | Status | Impact Score | Kategori Dampak | Deskripsi |
|---------|--------|--------------|-----------------|-----------|
| **CONSTITUTION-IR** | FROZEN | 10/10 | 🚨 CRITICAL | Perubahan akan memicu rekompilasi seluruh pipeline knowledge |
| **repository-state** | VERIFIED | 9/10 | 🚨 CRITICAL | SSOT seluruh sistem — semua tooling bergantung padanya |
| **KNOWLEDGE-SNAPSHOT** | FROZEN | 8/10 | 🔴 HIGH | Input utama pipeline knowledge |
| **KNOWLEDGE-IR** | FROZEN | 8/10 | 🔴 HIGH | Output pipeline 1-5, input ke planner |
| **DECISION-IR** | FROZEN | 7/10 | 🔴 HIGH | Output planner, input ke compiler rencana |
| **T001 ELS→EIR** | DRAFT | 7/10 | 🔴 HIGH | Awal rantai transformation — seluruh pipeline tergantung |
| **EVIDENCE-PROVENANCE-GRAPH** | FROZEN | 7/10 | 🔴 HIGH | Dasar seluruh sistem bukti eksekusi |
| **T002 EIR→CAG** | DRAFT | 6/10 | 🟠 MEDIUM | Bagian tengah rantai transformation |
| **T003 CAG→TSIR** | DRAFT | 6/10 | 🟠 MEDIUM | Bagian tengah rantai transformation |
| **T004 TSIR→Runtime** | DRAFT | 6/10 | 🟠 MEDIUM | Bagian tengah rantai transformation |
| **T005 Runtime→RepoProof** | DRAFT | 5/10 | 🟠 MEDIUM | Akhir rantai transformation |
| **repository-proof-output** | VERIFIED | 5/10 | 🟠 MEDIUM | Format bukti verifikasi |
| **product.contract** | DRAFT | 5/10 | 🟠 MEDIUM | Domain product — beberapa konsumen |
| **experience.contract** | DRAFT | 5/10 | 🟠 MEDIUM | Domain experience — beberapa konsumen |
| **deployment.contract** | DRAFT | 4/10 | 🟡 MODERATE | Domain deployment — beberapa konsumen |
| **sprint0-backlog** | VERIFIED | 4/10 | 🟡 MODERATE | Backlog Sprint 0 — konsumen terbatas |
| **sprint0-definition-of-done** | VERIFIED | 3/10 | 🟡 MODERATE | Kriteria DOD — konsumen terbatas |
| **gate-b-foundation** | REVIEWED | 3/10 | 🟡 MODERATE | Kontrak Gate B — konsumen terbatas |
| **identity-contract** | DRAFT | 3/10 | 🟡 MODERATE | Kontrak identitas — konsumen security |

---

## 3. Contoh Simulasi Dampak Perubahan

### Skenario 1: T001 ELS→EIR berubah (Impact Score = 7/10)
```
Dampak Langsung:
├─ T002 EIR→CAG (input spec berubah)
├─ T003 CAG→TSIR (input spec berubah)
├─ T004 TSIR→Runtime (input spec berubah)
├─ T005 Runtime→RepoProof (input spec berubah)
└─ repository-proof-output (output format proof bisa berubah)

Dampak Tidak Langsung:
├─ Semua test conformance T001-T005 perlu dijalankan ulang
├─ Semua evidence transformation proof perlu diregenerasi
├─ Predicate registry perlu diverifikasi kompatibilitasnya
└─ Proof ledger perlu memvalidasi format proof baru

Total konsumen terdampak: 7
Total langkah verifikasi yang diperlukan: 12
```

### Skenario 2: repository-state berubah (Impact Score = 9/10)
```
Dampak Langsung:
├─ ACL (Architecture Compliance Layer)
├─ eos_cli
├─ CI_pipeline
├─ compiler
├─ dashboard
└─ arch_check

Dampak Tidak Langsung:
├─ Semua gate status akan dibaca dari schema baru
├─ Dashboard perlu menyesuaikan tampilan status
├─ CI pipeline perlu menyesuaikan logika gate
├─ Arch check perlu memvalidasi schema baru
└─ Release gate perlu memahami aturan baru

Total konsumen terdampak: 6
Total langkah verifikasi yang diperlukan: 8
```

### Skenario 3: product.contract berubah (Impact Score = 5/10)
```
Dampak Langsung:
├─ product_composer
├─ deployment_pipeline
├─ licensing_service
└─ release_governance

Dampak Tidak Langsung:
├─ Test conformance product perlu dijalankan ulang
├─ Experience composer perlu memahami referensi product baru
└─ Packaging pipeline perlu menyesuaikan format product

Total konsumen terdampak: 4
Total langkah verifikasi yang diperlukan: 5
```

---

## 4. Formula Perhitungan Impact Score

```
Impact Score = (
  jumlah_kontrak_yang_mereferensikan * 2 +
  jumlah_runtime_implementation * 1.5 +
  jumlah_test_evidence * 1 +
  jumlah_api_consumer * 1 +
  status_kontrak (FROZEN = +3, VERIFIED = +2, DRAFT = +0)
) / bobot_normalisasi
```

| Faktor | Bobot | Alasan |
|--------|--------|--------|
| Kontrak yang mereferensikan | × 2 | Perubahan memerlukan perubahan berantai |
| Runtime implementation | × 1.5 | Kode perlu diperbarui dan di-deploy |
| Test & evidence | × 1 | Test perlu dijalankan ulang |
| API & consumer | × 1 | Konsumen eksternal perlu diverifikasi |
| Status FROZEN | +3 | Perubahan pada kontrak beku memiliki konsekuensi governance |
| Status VERIFIED | +2 | Perubahan pada kontrak terverifikasi memerlukan re-verifikasi |

---

## 5. Proses Change Impact Assessment (Sebelum Perubahan Disetujui)

### Langkah 1: Identifikasi Dasar
- [ ] Kontrak ID dan versi yang berubah
- [ ] Jenis perubahan (patch/minor/major)
- [ ] Alasan perubahan

### Langkah 2: Analisis Dependensi
- [ ] Temukan semua kontrak yang mereferensikan kontrak ini
- [ ] Hitung jumlah dependensi upstream dan downstream
- [ ] Verifikasi tidak ada dependensi siklik yang rusak

### Langkah 3: Analisis Konsumen
- [ ] Dapatkan daftar semua konsumen dari Consumer Traceability Matrix
- [ ] Klasifikasikan konsumen berdasarkan kategori
- [ ] Identifikasi konsumen kritis yang tidak boleh rusak

### Langkah 4: Analisis Runtime & Test
- [ ] Identifikasi semua implementasi runtime yang menggunakan kontrak
- [ ] Identifikasi semua test conformance yang bergantung padanya
- [ ] Identifikasi semua evidence yang perlu diregenerasi

### Langkah 5: Impact Assessment Akhir
- [ ] Hitung Impact Score menggunakan formula
- [ ] Klasifikasikan tingkat dampak (CRITICAL/HIGH/MEDIUM)
- [ ] Hasilkan daftar periksa verifikasi yang diperlukan
- [ ] Rekomendasikan apakah perubahan dapat dilanjutkan atau perlu ditunda

---

## 6. Aturan Perubahan Berdasarkan Status Kontrak

| Status Kontrak | Aturan Perubahan | Impact Score Minimum |
|----------------|------------------|---------------------|
| **FROZEN** | Hanya dapat berubah melalui proses governance formal dengan ADR | 7/10 |
| **VERIFIED** | Dapat berubah dengan re-verifikasi penuh semua dependensi | 4/10 |
| **REVIEWED** | Dapat berubah dengan review ulang | 3/10 |
| **DRAFT** | Dapat berubah tanpa batasan khusus | 0/10 |

---

## 7. Temuan Kritis

### 7.1 Critical Path Transformation
Perubahan pada T001 memiliki dampak berantai ke seluruh pipeline transformation. Ini adalah jalur kritis yang harus dijaga stabilitasnya.

### 7.2 Repository State Adalah Titik Tersempit
repository-state memiliki jumlah konsumen terbanyak (6), sehingga perubahan di sini memiliki konsekuensi terbesar.

### 7.3 Kontrak FROZEN Memiliki Dampak Tertinggi
Semua kontrak FROZEN memiliki Impact Score ≥ 7/10. Ini konsisten dengan aturan bahwa kontrak beku tidak boleh berubah sembarangan.

---

## 8. Rekomendasi

1. **Terapkan proses Change Impact Assessment untuk SEMUA perubahan kontrak**, bahkan yang terlihat kecil.
2. **Prioritaskan stabilitas T001-T005** — ini adalah jalur kritis utama.
3. **Jangan mengubah kontrak FROZEN tanpa ADR formal**.
4. **Lanjutkan ke Existing Capability Reuse Map** untuk memetakan infrastruktur apa saja yang sudah dapat digunakan untuk mengimplementasikan model ini.