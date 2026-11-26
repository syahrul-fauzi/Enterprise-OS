import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    // In a real implementation, this would fetch from RealitySignalRepository
    // For now, return static signals that match the expected format
    const signals = [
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
      },
      {
        id: "signal-004",
        type: "payment-received",
        source: "midtrans",
        description: "Pembayaran untuk pekerjaan 'Investasi X' telah diterima",
        timestamp: new Date(Date.now() - 1200000).toISOString(),
        actor: "external-system"
      },
      {
        id: "signal-005",
        type: "insight-generated",
        source: "companion",
        description: "Wawasan baru tersedia untuk pekerjaan 'Kasus Hukum Y'",
        timestamp: new Date(Date.now() - 1500000).toISOString(),
        actor: "eos-companion"
      }
    ];
    
    return NextResponse.json({ signals });
  } catch (error) {
    console.error("[Reality Signals API] Failed to fetch signals:", error);
    // Return fallback signals on error
    return NextResponse.json({
      signals: [
        {
          id: "signal-fallback-001",
          type: "universal",
          source: "system",
          description: "Sinyal realitas default dari sistem",
          timestamp: new Date().toISOString(),
          actor: "eos-system"
        }
      ]
    }, { status: 200 });
  }
}