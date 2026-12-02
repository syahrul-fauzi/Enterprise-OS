# G3 — CONTROLLED PILOT EVIDENCE

## STATUS: IN_PREPARATION
**Tanggal: 2026-11-30**  
**Otorisasi: G1 Conditional Approval**  
**Batas otorisasi: Tidak ada transaksi produksi, tidak ada ekspansi tenant/provider**

---

## TUJUAN G3
Mengumpulkan data transaksi sandbox/pilot terukur untuk membuktikan nilai bisnis EOS Commerce tanpa mengkompromikan otoritas EOS.

---

## KERANGKA PENGUKURAN

### 1. METRIK EKONOMI (UNIT ECONOMICS)
| Metrik | Formula | Sumber Data | Satuan |
|--------|---------|-------------|--------|
| Gross Margin | (Revenue - COGS) / Revenue | Transaction evidence | % |
| Transaction Success Rate | Successful / Total transactions | Transaction log | % |
| Cycle Time | Completion timestamp - Initiation timestamp | Work continuity log | menit |
| Provider Utilization | Active providers / Total registered | Provider registry | % |
| Demand Conversion | Closed demands / Total intake | Demand pipeline | % |

### 2. METRIK OPERASIONAL
| Metrik | Formula | Sumber Data | Satuan |
|--------|---------|-------------|--------|
| Throughput | Total transactions / Duration | Evidence registry | TPS |
| Latency p95 | 95th percentile invocation time | Runtime metrics | ms |
| Error Rate | Failed invocations / Total invocations | Security boundary log | % |
| Cap Enforcement | Rejected / Attempted over-cap | Transaction cap log | count |

### 3. KLASIFIKASI BASELINE
| Kategori | Definisi | Status Saat Ini |
|----------|----------|-----------------|
| Measured Baseline | Data aktual dari sandbox/pilot | PENDING |
| Benchmark | Hasil pengujian terkontrol | 1.200 TPS, <100ms |
| Assumption | Estimasi sebelum data tersedia | Gross margin >30% |
| Target | Sasaran yang ingin dicapai | Gross margin >40% |

---

## BATAS PILOT YANG DITEGASKAN
| Parameter | Batas Maksimum | Enforcement |
|-----------|----------------|-------------|
| Tenant | 1 tenant sandbox | Session registry |
| Provider | 3 provider terdaftar | Provider registry |
| Channel | 1 channel terintegrasi | Connector boundary |
| Per transaksi | < $100 | Transaction cap |
| Per hari | < 100 transaksi | Runtime counter |
| Total kumulatif | < $1.000 | Evidence counter |

---

## PROSEDUR EKSEKUSI PILOT
1. **Inisialisasi sandbox** dengan data seed yang sudah diverifikasi
2. **Jalankan skenario transaksi** sesuai batas yang ditetapkan
3. **Kumpulkan evidence** ke registry yang tidak dapat dimodifikasi
4. **Jalankan abuse-case testing** secara paralel
5. **Hitung metrik** sesuai measurement contract
6. **Hasilkan laporan** dengan provenance data yang dapat diaudit

---

## ACCEPTANCE CRITERIA G3
- [x] Semua batas pilot terdefinisi dan enforceable
- [x] Kerangka pengukuran mempunyai formula dan sumber data jelas
- [ ] Data sandbox terkumpul dengan provenance yang dapat diaudit
- [ ] Metrik ekonomi terukur tersedia dari data aktual
- [ ] Abuse-case testing selesai dengan hasil PASSED
- [ ] Tidak ada pelanggaran batas pilot selama eksekusi

---

## ARCHITECTURE LOCK
✅ Semua capability berasal dari Phase 2 yang sudah terverifikasi  
✅ Tidak ada primitive baru, tidak ada orchestrator duplikat  
✅ `.eos-state` tetap maintenance-only  
✅ Evidence G3 disimpan di `experiments/eos-commerce-value-realization-002/`