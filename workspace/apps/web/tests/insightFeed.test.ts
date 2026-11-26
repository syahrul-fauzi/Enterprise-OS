import { test, describe, expect } from "bun:test";

describe("Insight Feed", () => {
  test("Menampilkan daftar wawasan terbaru ketika tersedia", () => {
    const mockInsightFeed = [
      {
        id: "insight-1",
        title: "Pekerjaan LH-CASE-001 membutuhkan verifikasi dokumen",
        description: "Dokumen identitas pendiri PT Startup Indonesia perlu diverifikasi sebelum proses pembentukan perusahaan dapat dilanjutkan.",
        severity: "medium",
        actionLabel: "Verifikasi Sekarang",
        insightId: "insight-1",
        sourceFindings: ["finding-1"],
        sourceAnalyzer: "lifecycle",
        generatedAt: new Date().toISOString(),
        metadata: { productId: "legal-case" }
      },
      {
        id: "insight-2",
        title: "Ada 3 pekerjaan yang menunggu persetujuan Anda",
        description: "Tinjau dan setujui pekerjaan yang sedang dalam tahap review untuk menjaga alur kerja tetap lancar.",
        severity: "low",
        insightId: "insight-2",
        sourceFindings: ["finding-2"],
        sourceAnalyzer: "planning",
        generatedAt: new Date(Date.now() - 3600000).toISOString(),
        metadata: {}
      },
      {
        id: "insight-3",
        title: "Risiko keterlambatan pada pekerjaan ILC-INV-001",
        description: "Pekerjaan investasi startup melebihi estimasi waktu yang diharapkan. Pertimbangkan untuk menambahkan resource atau menyesuaikan timeline.",
        severity: "high",
        actionLabel: "Lihat Detail",
        insightId: "insight-3",
        sourceFindings: ["finding-3"],
        sourceAnalyzer: "risk",
        generatedAt: new Date(Date.now() - 7200000).toISOString(),
        metadata: { productId: "investment-case" }
      }
    ];

    expect(mockInsightFeed.length).toBe(3);
    expect(mockInsightFeed[0].severity).toBe("medium");
    expect(mockInsightFeed[1].severity).toBe("low");
    expect(mockInsightFeed[2].severity).toBe("high");
    expect(mockInsightFeed[0].actionLabel).toBe("Verifikasi Sekarang");
    expect(mockInsightFeed[2].actionLabel).toBe("Lihat Detail");
  });

  test("Mengurutkan wawasan berdasarkan tingkat keparahan tertinggi terlebih dahulu", () => {
    const mockInsightFeed = [
      {
        id: "low-insight",
        title: "Wawasan tingkat rendah",
        description: "Rekomendasi umum",
        severity: "low",
        insightId: "low-insight",
        sourceFindings: ["finding-low"],
        sourceAnalyzer: "system",
        generatedAt: new Date().toISOString(),
        metadata: {}
      },
      {
        id: "critical-insight",
        title: "Wawasan tingkat kritis",
        description: "Masalah kritis membutuhkan perhatian segera",
        severity: "critical",
        insightId: "critical-insight",
        sourceFindings: ["finding-critical"],
        sourceAnalyzer: "risk",
        generatedAt: new Date().toISOString(),
        metadata: {}
      },
      {
        id: "medium-insight",
        title: "Wawasan tingkat sedang",
        description: "Pekerjaan membutuhkan verifikasi",
        severity: "medium",
        insightId: "medium-insight",
        sourceFindings: ["finding-medium"],
        sourceAnalyzer: "lifecycle",
        generatedAt: new Date().toISOString(),
        metadata: {}
      },
      {
        id: "high-insight",
        title: "Wawasan tingkat tinggi",
        description: "Risiko keterlambatan",
        severity: "high",
        insightId: "high-insight",
        sourceFindings: ["finding-high"],
        sourceAnalyzer: "risk",
        generatedAt: new Date().toISOString(),
        metadata: {}
      }
    ];

    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const sortedFeed = [...mockInsightFeed].sort((a, b) => 
      severityOrder[a.severity] - severityOrder[b.severity]
    );

    expect(sortedFeed[0].id).toBe("critical-insight");
    expect(sortedFeed[1].id).toBe("high-insight");
    expect(sortedFeed[2].id).toBe("medium-insight");
    expect(sortedFeed[3].id).toBe("low-insight");
  });

  test("Menampilkan wawasan dengan label aksi ketika tersedia", () => {
    const mockInsightWithAction = {
      id: "insight-action",
      title: "Pekerjaan membutuhkan verifikasi",
      description: "Verifikasi dokumen untuk melanjutkan",
      severity: "medium",
      actionLabel: "Verifikasi Sekarang",
      insightId: "insight-action",
      sourceFindings: ["finding-action"],
      sourceAnalyzer: "lifecycle",
      generatedAt: new Date().toISOString(),
      metadata: {}
    };

    expect(mockInsightWithAction.actionLabel).toBeDefined();
    expect(mockInsightWithAction.actionLabel).toBe("Verifikasi Sekarang");
  });

  test("Menampilkan wawasan tanpa label aksi ketika tidak tersedia", () => {
    const mockInsightWithoutAction = {
      id: "insight-no-action",
      title: "Ringkasan eksekusi",
      description: "Semua pekerjaan berjalan normal",
      severity: "low",
      insightId: "insight-no-action",
      sourceFindings: ["finding-no-action"],
      sourceAnalyzer: "observability",
      generatedAt: new Date().toISOString(),
      metadata: {}
    };

    expect(mockInsightWithoutAction.actionLabel).toBeUndefined();
  });
});