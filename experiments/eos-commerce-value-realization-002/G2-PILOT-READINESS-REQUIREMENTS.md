# G2 — Pilot Readiness Requirements

**Status: IN PREPARATION**
**Authorization Reference: G1-CONDITIONAL-APPROVAL-RECORD.json**
**Initiation Timestamp: 2026-11-30T15:00:00.000Z**

---

## Pilot Scope Boundaries (Non-Negotiable)

| Parameter | Batas Pilot | Alasan |
|-----------|-------------|--------|
| Tenant | 1 tenant terkontrol | Menghindari ekspansi multi-tenant tanpa validasi |
| Provider | Maksimal 5 provider terverifikasi | Membatasi variabel pengujian |
| Channel | Hanya sandbox in-memory | Tidak ada transaksi database produksi |
| Batas per transaksi | < $100 | Membatasi risiko finansial |
| Batas per hari | < 100 transaksi | Membatasi beban sistem |
| Batas total | < $1.000 | Batas eksposur maksimum |

---

## Required Pilot Controls

### 1. Transaction Boundary Enforcement
- Semua transaksi harus melalui pipeline commerce yang sudah terverifikasi Phase 2
- Setiap transaksi harus memiliki evidence chain yang tidak dapat dimodifikasi
- Otomatis menolak transaksi yang melebihi batas pilot
- Log semua upaya transaksi yang melebihi batas sebagai abuse-case

### 2. Rollback Mechanism
- Setiap transaksi harus memiliki status audit trail lengkap
- Kemampuan rollback per transaksi tanpa mempengaruhi transaksi lain
- Tidak ada perubahan state persisten tanpa evidence yang tervalidasi
- Semua state sandbox dapat di-reset ke kondisi awal kapan saja

### 3. Monitoring & Observability
- Metrik real-time: jumlah transaksi, total nilai, latency, tingkat keberhasilan
- Alert otomatis jika mendekati batas pilot
- Audit log lengkap untuk setiap langkah alur transaksi
- Pemisahan jelas antara measured baseline, benchmark, asumsi, dan target

### 4. Approval Gates
- Setiap transaksi harus melalui sequence: demand → offer → matching → proposal
- Tidak ada bypass alur tanpa persetujuan eksplisit
- Semua keputusan persetujuan harus tercatat sebagai evidence
- Gate approval terpisah sebelum tahap produksi

### 5. Exception Handling
- Katalog exception yang sudah terdefinisi sebelumnya (dari Phase 2)
- Setiap exception harus menghasilkan evidence penanganan
- Tidak ada penanganan exception ad-hoc tanpa review
- Semua exception dicatat sebagai bagian dari security boundary testing

---

## Security & Abuse-Case Testing Requirements

| Kategori | Acceptance Criteria | Status |
|----------|---------------------|--------|
| Tenant Isolation | Tidak ada cross-tenant data leakage | Conditional (needs validation) |
| Unauthorized Access | Semua upaya akses tidak sah ditolak | Conditional (needs validation) |
| Transaction Tampering | Upaya modifikasi state transaksi ditolak | Conditional (needs validation) |
| Boundary Bypass | Upaya melewati alur pipeline ditolak | Conditional (needs validation) |
| Overload Attempt | Upaya beban berlebih ditangani dengan benar | Conditional (needs validation) |

---

## Architecture Lock Enforcement (Tidak Boleh Berubah)

✅ **Yang Diizinkan**:
- Menggunakan semua capability commerce yang sudah terverifikasi Phase 2
- Menjalankan skenario transaksi sandbox dalam batas pilot
- Mengumpulkan evidence dan metrik untuk G3
- Mendokumentasikan provenance data

❌ **Yang Dilarang**:
- Membangun capability baru
- Membuat orchestrator atau Core primitive duplikat
- Memodifikasi `.eos-state` selain maintenance
- Mengizinkan transaksi produksi sebelum G4 approval
- Mengklaim unit economics tervalidasi sebelum data aktual tersedia

---

## Next Steps for G2 Readiness

1.  Jalankan abuse-case testing untuk memvalidasi security boundary
2.  Kumpulkan lebih banyak skenario transaksi sandbox untuk memperluas measured baseline
3.  Dokumentasikan provenance chain untuk semua metrik ekonomi dan operasional
4.  Siapkan acceptance criteria final untuk G3 Controlled Pilot Evidence