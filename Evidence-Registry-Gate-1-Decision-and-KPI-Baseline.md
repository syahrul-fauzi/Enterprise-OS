# Evidence Registry Reliability — Gate 1 Decision & KPI Baseline

**Status:** GATE 1 PREPARATION  
**Gate 2 Authorization:** NOT YET AUTHORIZED  
**Work Package:** P2.2-D First Tranche  
**Decision Owner:** Domain Owner Evidence  
**Allocation Ceiling:** 10 engineering hours/week  
**Reference:** P2.2-D Portfolio Decision & Roadmap

---

## 1. EXECUTIVE SUMMARY

Dokumen ini adalah kontrak eksekusi terukur untuk **Evidence Registry Reliability** sebagai first tranche dari roadmap 90 hari. Persiapan dokumen sudah disetujui, tetapi implementasi belum boleh dimulai sebelum kapasitas aktual dikonfirmasi dan Gate 2 disetujui secara eksplisit.

**Prinsip panduan:**
- Evidence Registry adalah reference vertical slice untuk membuktikan bahwa EOS dapat meningkatkan reliabilitas shared capability dan memberikan leverage nyata ke seluruh consumer
- Tidak ada perubahan Core, primitive, atau `.eos-state` — semua pekerjaan menggunakan capability yang sudah ada
- Kapasitas adalah allocation ceiling, bukan kewajiban menghabiskan jam yang dialokasikan
- Semua keputusan didasarkan pada bukti, bukan proyeksi

---

## 2. ACCEPTANCE CRITERIA & KPI DICTIONARY

| KPI | Target | Acceptance | Definisi Pengukuran |
|-----|--------|------------|---------------------|
| **Availability** | ≥99.9% | Terukur dari uptime SLI | Toleransi downtime ≤43,8 menit/bulan atau ≤10,08 menit/minggu. SLO dihitung berdasarkan service hours, maintenance terencana tidak masuk denominator. |
| **Capability Reuse** | 70.6% | Denominator dan reuse definition tervalidasi | Persentase consumer yang menggunakan Evidence Registry untuk operasi kritis, dihitung dari total operasi yang memerlukan evidence. |
| **Evidence Completeness** | 100% | Seluruh operasi kritis memiliki evidence | Setiap operasi yang mengubah state bisnis memiliki record evidence yang lengkap, tidak ada operasi tanpa jejak audit. |
| **Data Integrity** | 100% | Tidak ada kehilangan atau korupsi evidence | Hash evidence tetap konsisten sepanjang siklus hidup, tidak ada modifikasi tanpa authority, tidak ada kehilangan data selama migrasi. |
| **Unauthorized Mutation** | 0 | Tidak ada perubahan tanpa authority | Semua perubahan pada Evidence Registry memiliki decision traceability dan otorisasi yang sesuai. |
| **Weekly Review** | 1 kali/minggu | Evidence dan keputusan tercatat | Setiap minggu ada review formal yang membandingkan actual dengan baseline, dengan record bukti yang lengkap. |

### Catatan pengukuran penting:
- 99,9% availability menggunakan SLI yang mewakili keberhasilan pengguna, bukan hanya status server hidup
- Error budget policy: jika error budget habis, hentikan perubahan non-emergency sampai reliabilitas pulih
- Reuse rate dihitung dari penggunaan aktual, bukan deklarasi consumer

---

## 3. ROLLBACK & STOP CONDITIONS

Empat kondisi yang harus menghentikan atau membatasi rollout:

| Kondisi | Tindakan |
|---------|----------|
| Availability turun di bawah SLO | Pause rollout, investigasi, recovery. Gunakan error budget policy sesuai standar Google SRE. |
| Evidence hilang, korup, atau tidak konsisten | Stop segera, lindungi data dan lakukan recovery. Jangan lanjutkan operasi sampai integritas terverifikasi. |
| Authority atau tenant boundary dilanggar | Stop segera dan eskalasi security. Buat incident record lengkap. |
| Regression pada consumer capability | Rollback perubahan terkait, verifikasi consumer sebelum melanjutkan. |

### Aturan tambahan:
1. Rollback harus mempertahankan evidence historis
2. Jangan melakukan destructive migration tanpa recovery path yang teruji
3. Perubahan schema harus backward-compatible selama rollout
4. Setiap rollback menghasilkan incident/evidence record
5. Tidak ada automatic retry yang menyebabkan duplicate Work atau evidence
6. Gunakan staged rollout atau canary jika mekanisme deployment mendukungnya

---

## 4. CAPACITY CONFIRMATION BASELINE

| Komponen | Kebutuhan | Status |
|----------|-----------|--------|
| Evidence Registry engineering | Maksimum 10 jam/minggu (allocation ceiling) | OPEN — KONFIRMASI DIPERLUKAN |
| Domain Owner Evidence | Accountable decision owner | CONFIRMED |
| Production assurance | Tidak boleh terganggu | CONFIRMED — allocation ceiling termasuk ruang cadangan |
| Incident reserve | Tetap tersedia | CONFIRMED — 30% kapasitas total dialokasikan untuk operasional tak terencana |
| Weekly review | Terjadwal | CONFIRMED — setiap minggu pada hari Senin pukul 09.00 |

**Penting:** Allocation ceiling 10 jam/minggu bukan bukti bahwa 10 jam benar-benar tersedia. Kapasitas aktual harus dikonfirmasi oleh pihak yang mengendalikan alokasi engineering sebelum first tranche memperoleh izin implementasi. Jika 10 jam tidak tersedia, kurangi scope atau sesuaikan jadwal. Jangan mengambil kapasitas dari kewajiban production assurance tanpa keputusan eksplisit.

---

## 5. GATE 1 READINESS CHECKLIST

**Status:** 0/7

- [ ] Domain Owner Evidence mengonfirmasi accountability dan delegation
- [ ] Baseline uptime dan periode pengukuran disepakati
- [ ] Definisi reuse 70,6% dan denominator tersedia
- [ ] Evidence integrity dan tenant isolation baseline tersedia
- [ ] Kapasitas aktual maksimum 10 jam/minggu dikonfirmasi
- [ ] Engineering acceptance dan rollback owner ditentukan
- [ ] Weekly review dan escalation path ditetapkan

Ini adalah checklist persiapan, bukan bukti otomatis. Semua item harus terpenuhi sebelum Gate 2 dapat diajukan.

---

## 6. EXECUTION SEQUENCE

1. **Gate 1:** kunci owner, baseline, KPI, kapasitas, dan acceptance criteria
2. **Gate 2:** review dan otorisasi first tranche secara eksplisit
3. **Execution:** implementasi dengan reuse capability yang sudah ada
4. **Weekly review:** ukur reliability, reuse, evidence integrity, dan dampak consumer
5. **Gate 3:** perluasan hanya jika hasilnya terbukti

**Tidak ada kebutuhan:**
- Membuat orchestrator baru
- Membuat capability baru
- Membuat primitive baru
- Mengubah Core atau `.eos-state`

Semua pekerjaan adalah maintenance dan improvement pada capability yang sudah ada.

---

## 7. GATE 2 AUTHORIZATION RECORD

**Gate 2 Status:** NOT YET AUTHORIZED  
**Authorization Date:** —  
**Authorized By:** —  
**Conditions:** —  
**Capacity Allocated:** —  
**Start Date:** —

*Gate 2 hanya akan diotorisasi setelah semua item checklist Gate 1 terpenuhi dan kapasitas aktual dikonfirmasi.*

---

## 8. NEXT ACTION

Selesaikan checklist Gate 1, konfirmasi kapasitas aktual, dan ajukan Gate 2 authorization untuk first tranche Evidence Registry Reliability.