# UP-17 — Production Expansion Readiness Boundary

**Status: DEFINED**
**Tanggal: 2026-12-02**
**Prinsip Panduan: Jangan menyamakan governance integrity dengan production readiness.**

---

## 1. Batas Eksplisit — Apa yang SUDAH Terbukti dan Dapat Digunakan

✅ **Area yang 100% siap untuk workload baru:**
- Governance baseline yang melindungi enam canonical boundary classes
- Jalur authorization inti `security-hardening.authorize`
- Universal Adapter Contract untuk Ruflo dan Paperclip runtime
- Cross-channel execution parity untuk channel yang terdaftar (CLI, MCP, CAND-002)
- Stabilitas `logicalWorkId` sebagai continuity object
- Verifikasi JWT CAND-002 dengan issuer, audience, dan expiry
- Prinsip "Never Trust Channel-Provided IDs" yang diterapkan di semua adapter channel
- Kemampuan EOS untuk mempertahankan semantic authority atas state canonical-nya dalam skenario normal

Area di atas dapat langsung digunakan untuk mengembangkan vertical slices baru yang memberikan nilai bisnis nyata, tanpa menunggu penutupan residual risk yang tersisa.

---

## 2. Batas Eksplisit — Apa yang BELUM Siap dan TIDAK Diizinkan untuk Production Expansion

❌ **Area yang tidak diizinkan untuk ekspansi produksi sebelum assurance gap ditutup:**
1. **Ekspansi skenario remote completion tanpa negative test CDR-06**
   - Jangan mengandalkan hasil eksekusi runtime eksternal yang tidak diverifikasi sepenuhnya
   
2. **Penggunaan revocation pada skenario keamanan kritis sebelum negative test CDR-09**
   - Jangan menganggap bahwa pencabutan authorization sudah cukup untuk menghentikan akses berikutnya pada skenario dengan risiko tinggi
   
3. **Ekspansi workload yang bergantung pada ketahanan runtime failure sebelum negative test CDR-10**
   - Jangan menjalankan workload dengan SLA ketersediaan tinggi sebelum continuity pada skenario crash penuh terverifikasi
   
4. **Integrasi dengan sistem eksternal yang dapat menulis state secara konkuren sebelum negative test CDR-12**
   - Jangan menghubungkan EOS dengan sistem eksternal yang dapat menghasilkan konflik state tanpa verifikasi bahwa EOS tetap memegang semantic authority

---

## 3. Pemisahan Jelas: Governance Integrity vs Production Readiness

| Dimensi | Governance Integrity (Sudah Terbukti) | Production Readiness (Sebagian Belum Terbukti) |
|---------|---------------------------------------|------------------------------------------------|
| Enam boundary classes | 100% terverifikasi | Tetap terjaga meskipun assurance gap belum ditutup |
| Prinsip fundamental EOS | Terbukti konsisten | Tidak berubah |
| Jalur authorization inti | Tidak ada pelanggaran | Dapat digunakan untuk workload baru |
| Negative test untuk skenario edge failure | Belum lengkap | Diperlukan sebelum ekspansi produksi skenario tertentu |

**Kesimpulan penting:**
> Governance integrity EOS sudah kuat dan dapat dipercaya. Production readiness untuk skenario ekstrem tertentu memerlukan negative test tambahan, namun itu tidak mengurangi kebenaran dari governance baseline yang sudah terbukti.

---

## 4. Aturan Ekspansi yang Diizinkan Saat Ini

Workload baru yang diizinkan untuk dikembangkan saat ini (tanpa menunggu penutupan 4 assurance gap):
- Vertical slices yang seluruhnya berjalan di dalam runtime EOS yang terdaftar
- Workload yang tidak bergantung pada revocation untuk skenario keamanan kritis
- Workload yang tidak mensimulasikan crash runtime penuh
- Workload yang tidak terhubung dengan sistem eksternal yang dapat menulis state secara konkuren

Ini adalah cakupan yang cukup luas untuk menghasilkan nilai bisnis nyata melalui Ecosystem Operational Leverage.

---

## 5. Batasan Final

**Production expansion untuk area yang dilarang di atas TIDAK diotorisasi sampai negative test yang sesuai selesai dan didokumentasikan.**

Namun, pengembangan workload baru dalam batas yang diizinkan di atas TIDAK memerlukan otorisasi tambahan. Hal ini sepenuhnya sesuai dengan arah strategis pasca UP-17 menuju Ecosystem Operational Leverage.
