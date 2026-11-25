const fs = require('fs');

// 7 area evaluasi berbobot sesuai mandat War Room Phase 5
const PHASE5_CRITERIA = {
  businessOutcome: { weight: 0.20, name: 'Business Outcome Konkret' },
  realExecution: { weight: 0.15, name: 'Real Execution (bukan demo)' },
  existingFoundation: { weight: 0.20, name: 'Existing Foundation Readiness' },
  faceExperience: { weight: 0.15, name: 'FACE Experience' },
  connectorLeverage: { weight: 0.10, name: 'Connector Leverage' },
  watchdogAssurance: { weight: 0.10, name: 'Watchdog Assurance' },
  operationalRisk: { weight: 0.10, name: 'Operational Risk' }
};

// Data evaluasi spesifik untuk masing-masing kandidat HIGH PRIORITY
const CANDIDATE_EVALUATION = {
  'connector-ecosystem': {
    businessOutcome: {
      score: 0.95,
      reasoning: 'Menghasilkan integrasi nyata dengan sistem eksternal (SLF, OSS, Kemenkumham, perbankan) yang dapat diverifikasi secara langsung. Outcome bisnis konkret: data masuk, transaksi tercatat, status sinkron. Tidak memerlukan persetujuan manusia tambahan.'
    },
    realExecution: {
      score: 1.0,
      reasoning: 'Alur eksekusi sudah terdefinisi penuh: discovery → authentication → data mapping → invocation → evidence. Bukan demo, tapi koneksi nyata dengan sistem eksternal yang sudah memiliki kontrak.'
    },
    existingFoundation: {
      score: 1.0,
      reasoning: 'Menggunakan SEMUA 6 kategori fondasi EOS tanpa pengecualian: Work Core, Capability contracts, Executor, Authorization, Evidence Registry, FACE. Reuse count 6/6.'
    },
    faceExperience: {
      score: 0.90,
      reasoning: 'Aktor bisnis dapat melihat status konektor, log aktivitas, dan hasil sinkronisasi melalui FACE. Sudah ada komponen UI untuk monitoring integrasi.'
    },
    connectorLeverage: {
      score: 1.0,
      reasoning: 'Ini adalah capability yang secara langsung menggunakan seluruh kekuatan Connector Ecosystem. Tidak perlu menciptakan otoritas baru, hanya menggunakan konektor yang sudah ada.'
    },
    watchdogAssurance: {
      score: 0.95,
      reasoning: 'Setiap invokasi konektor menghasilkan bukti di Evidence Registry. Dapat diverifikasi secara independen melalui log, status koneksi, dan data yang masuk.'
    },
    operationalRisk: {
      score: 0.90,
      reasoning: 'Risiko terbesar adalah ketersediaan sistem eksternal, namun itu di luar kendali EOS. Semua dependency internal sudah terpenuhi. Tidak ada frozen core changes.'
    }
  },
  'business-os': {
    businessOutcome: {
      score: 0.90,
      reasoning: 'Menghasilkan pengalaman operasional bisnis yang terintegrasi: dashboard, task list, notifikasi. Outcome bisnis konkret: aktor memiliki tampilan kerja yang terorganisir.'
    },
    realExecution: {
      score: 0.85,
      reasoning: 'Alur eksekusi memerlukan sinkronisasi antar beberapa capability. Ada beberapa gap dalam integrasi antar komponen yang perlu diisi.'
    },
    existingFoundation: {
      score: 0.90,
      reasoning: 'Menggunakan 5 dari 6 kategori fondasi EOS. Belum ada executor khusus untuk orchestrasi business view. Reuse count 5/6.'
    },
    faceExperience: {
      score: 1.0,
      reasoning: 'Ini adalah capability yang paling terasa oleh aktor bisnis melalui FACE. Semua interaksi pengguna berlangsung di sini.'
    },
    connectorLeverage: {
      score: 0.80,
      reasoning: 'Menggunakan konektor untuk data sumber, namun bukan capability utama yang bergantung pada konektor. Integrasi konektor adalah pendukung, bukan inti.'
    },
    watchdogAssurance: {
      score: 0.85,
      reasoning: 'Bukti dihasilkan dari aksi pengguna, namun ada beberapa state view yang sulit diverifikasi secara independen tanpa konteks UI.'
    },
    operationalRisk: {
      score: 0.85,
      reasoning: 'Risiko terbesar adalah kompleksitas integrasi antar view. Perlu memastikan tidak ada state yang tidak konsisten antar komponen.'
    }
  },
  'genesis': {
    businessOutcome: {
      score: 0.85,
      reasoning: 'Menghasilkan konteks operasional baru: kasus baru, proyek baru, kesepakatan baru. Outcome bisnis konkret: konteks kerja baru terbentuk dengan benar.'
    },
    realExecution: {
      score: 0.90,
      reasoning: 'Alur eksekusi sudah terdefinisi: inisiasi → parameterisasi → otorisasi → pembuatan konteks → bukti. Bisa dijalankan tanpa intervensi manusia tambahan.'
    },
    existingFoundation: {
      score: 1.0,
      reasoning: 'Menggunakan SEMUA 6 kategori fondasi EOS tanpa pengecualian. Reuse count 6/6 sama seperti connector-ecosystem.'
    },
    faceExperience: {
      score: 0.80,
      reasoning: 'Aktor bisnis dapat melihat form inisiasi konteks baru, namun pengalaman FACE untuk alur genesis masih terbatas dibandingkan business-os.'
    },
    connectorLeverage: {
      score: 0.85,
      reasoning: 'Menggunakan konektor untuk validasi data eksternal saat inisiasi, namun itu bukan bagian inti dari alur genesis.'
    },
    watchdogAssurance: {
      score: 0.90,
      reasoning: 'Setiap pembuatan konteks menghasilkan bukti lengkap di Evidence Registry. Dapat diverifikasi secara independen melalui Work Core.'
    },
    operationalRisk: {
      score: 0.85,
      reasoning: 'Risiko terbesar adalah kesalahan parameter inisiasi konteks. Perlu memastikan otorisasi dan validasi berjalan dengan benar.'
    }
  }
};

// Hitung skor final untuk masing-masing kandidat
function calculateFinalScores() {
  const results = {};
  
  Object.keys(CANDIDATE_EVALUATION).forEach(candidateId => {
    const evaluation = CANDIDATE_EVALUATION[candidateId];
    let totalScore = 0;
    const breakdown = {};
    
    Object.keys(PHASE5_CRITERIA).forEach(criteriaKey => {
      const criteria = PHASE5_CRITERIA[criteriaKey];
      const score = evaluation[criteriaKey].score;
      const weightedScore = score * criteria.weight;
      totalScore += weightedScore;
      
      breakdown[criteriaKey] = {
        name: criteria.name,
        rawScore: score,
        weight: criteria.weight,
        weightedScore: weightedScore,
        reasoning: evaluation[criteriaKey].reasoning
      };
    });
    
    results[candidateId] = {
      finalScore: totalScore,
      breakdown: breakdown
    };
  });
  
  // Urutkan kandidat berdasarkan skor final
  const sortedCandidates = Object.keys(results).sort((a, b) => {
    return results[b].finalScore - results[a].finalScore;
  });
  
  return {
    candidates: results,
    sorted: sortedCandidates,
    criteria: PHASE5_CRITERIA
  };
}

// Hasilkan output analisis
const analysisResult = calculateFinalScores();

console.log('=== PHASE 5 COMPARISON RESULTS ===\n');

analysisResult.sorted.forEach((candidateId, index) => {
  const candidate = analysisResult.candidates[candidateId];
  console.log(`${index + 1}. ${candidateId} — Skor Final: ${candidate.finalScore.toFixed(3)}`);
  console.log('   Breakdown:');
  
  Object.keys(candidate.breakdown).forEach(criteriaKey => {
    const b = candidate.breakdown[criteriaKey];
    console.log(`   - ${b.name}: ${b.rawScore.toFixed(2)} × ${b.weight} = ${b.weightedScore.toFixed(3)}`);
  });
  
  console.log('');
});

// Simpan hasil ke file JSON
fs.writeFileSync(
  '/home/ios-id/eos/phase5-comparison-results.json',
  JSON.stringify({
    timestamp: new Date().toISOString(),
    workId: 'EOS-CAPABILITY-LEVERAGE-001',
    phase: 'PHASE-5 — NEXT VERTICAL SLICE DECISION',
    criteria: PHASE5_CRITERIA,
    evaluation: CANDIDATE_EVALUATION,
    results: analysisResult
  }, null, 2)
);

console.log('Hasil perbandingan disimpan ke phase5-comparison-results.json');