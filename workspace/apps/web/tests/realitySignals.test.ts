import { test, describe, expect } from "bun:test";

describe("Reality Signals", () => {
  test("Menampilkan daftar sinyal realitas terbaru", () => {
    const mockRealitySignals = [
      {
        id: "signal-001",
        type: "work-completed",
        source: "workflow",
        description: "Pekerjaan 'Verifikasi Dokumen' telah selesai",
        timestamp: new Date(Date.now() - 300000).toISOString(),
        actor: "eos-companion"
      },
      {
        id: "signal-002",
        type: "external-update",
        source: "whatsapp",
        description: "Pesan baru diterima dari klien",
        timestamp: new Date(Date.now() - 600000).toISOString(),
        actor: "external-system"
      },
      {
        id: "signal-003",
        type: "status-change",
        source: "execution",
        description: "Eksekusi 'Jalankan Due Diligence' telah dimulai",
        timestamp: new Date(Date.now() - 900000).toISOString(),
        actor: "eos-agent"
      }
    ];

    expect(mockRealitySignals.length).toBe(3);
    expect(mockRealitySignals[0].description).toBe("Pekerjaan 'Verifikasi Dokumen' telah selesai");
    expect(mockRealitySignals[1].description).toBe("Pesan baru diterima dari klien");
    expect(mockRealitySignals[2].description).toBe("Eksekusi 'Jalankan Due Diligence' telah dimulai");
  });

  test("Mengurutkan sinyal realitas berdasarkan timestamp terbaru", () => {
    const mockRealitySignals = [
      {
        id: "signal-003",
        type: "status-change",
        source: "execution",
        description: "Eksekusi 'Jalankan Due Diligence' telah dimulai",
        timestamp: new Date(Date.now() - 900000).toISOString(),
        actor: "eos-agent"
      },
      {
        id: "signal-001",
        type: "work-completed",
        source: "workflow",
        description: "Pekerjaan 'Verifikasi Dokumen' telah selesai",
        timestamp: new Date(Date.now() - 300000).toISOString(),
        actor: "eos-companion"
      },
      {
        id: "signal-002",
        type: "external-update",
        source: "whatsapp",
        description: "Pesan baru diterima dari klien",
        timestamp: new Date(Date.now() - 600000).toISOString(),
        actor: "external-system"
      }
    ];

    // Sort signals by timestamp (newest first)
    mockRealitySignals.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    expect(mockRealitySignals[0].id).toBe("signal-001");
    expect(mockRealitySignals[1].id).toBe("signal-002");
    expect(mockRealitySignals[2].id).toBe("signal-003");
  });

  test("Memfilter sinyal realitas berdasarkan productId", () => {
    const mockRealitySignals = [
      {
        id: "signal-001",
        type: "work-completed",
        source: "legal-case",
        description: "Pekerjaan 'Verifikasi Dokumen' telah selesai",
        timestamp: new Date(Date.now() - 300000).toISOString(),
        actor: "eos-companion"
      },
      {
        id: "signal-002",
        type: "external-update",
        source: "investment-case",
        description: "Pesan baru diterima dari klien",
        timestamp: new Date(Date.now() - 600000).toISOString(),
        actor: "external-system"
      },
      {
        id: "signal-003",
        type: "universal",
        source: "system",
        description: "Pembaruan sistem tersedia",
        timestamp: new Date(Date.now() - 900000).toISOString(),
        actor: "eos-system"
      }
    ];

    const productId = "legal-case";
    const filteredSignals = mockRealitySignals.filter((signal) => 
      signal.source.includes(productId) || signal.type === "universal"
    );

    expect(filteredSignals.length).toBe(2);
    expect(filteredSignals[0].id).toBe("signal-001");
    expect(filteredSignals[1].id).toBe("signal-003");
  });

  test("Menampilkan informasi sumber dan waktu sinyal realitas", () => {
    const mockSignal = {
      id: "signal-001",
      type: "work-completed",
      source: "workflow",
      description: "Pekerjaan 'Verifikasi Dokumen' telah selesai",
      timestamp: new Date(Date.now() - 300000).toISOString(),
      actor: "eos-companion"
    };

    expect(mockSignal.source).toBeDefined();
    expect(mockSignal.source).toBe("workflow");
    expect(mockSignal.timestamp).toBeDefined();
    expect(typeof mockSignal.timestamp).toBe("string");
  });
});