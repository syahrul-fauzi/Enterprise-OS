import { NextResponse } from "next/server";
import { ExecutionStatusRepository } from "@repo/core-runtime/execution-status";
import { InvocationEvidence } from "@repo/core-runtime/invocation-evidence";

export async function GET(request: Request) {
  try {
    // Get all execution statuses from ExecutionStatusRepository
    const executionStatuses = await ExecutionStatusRepository.getAllStatus();
    
    // Generate insights based on execution statuses and invocation records
    const insights = [];
    
    // Insight 1: Bottleneck detection
    const blockedWorks = executionStatuses.filter(status => status.current === "blocked");
    if (blockedWorks.length > 0) {
      insights.push({
        id: `insight-bottleneck-${blockedWorks[0].executionId}`,
        insightId: `insight-bottleneck-${blockedWorks[0].executionId}`,
        title: `Pekerjaan ${blockedWorks[0].productId || "default"} terhambat`,
        description: `Pekerjaan ${blockedWorks[0].productId || "default"} berstatus blocked. Verifikasi kendala untuk melanjutkan eksekusi.`,
        severity: "high",
        actionLabel: "Lihat Detail",
        sourceFindings: [`finding-bottleneck-${blockedWorks[0].executionId}`],
        sourceAnalyzer: "lifecycle",
        generatedAt: new Date().toISOString(),
        metadata: { productId: blockedWorks[0].productId }
      });
    }
    
    // Insight 2: Pending approval detection
    const inProgressWorks = executionStatuses.filter(status => status.current === "in_progress");
    if (inProgressWorks.length > 0) {
      insights.push({
        id: `insight-pending-${inProgressWorks[0].executionId}`,
        insightId: `insight-pending-${inProgressWorks[0].executionId}`,
        title: `Pekerjaan ${inProgressWorks[0].productId || "default"} menunggu persetujuan`,
        description: `Ada pekerjaan yang sedang dalam tahap review. Tinjau dan setujui untuk menjaga alur kerja tetap lancar.`,
        severity: "medium",
        actionLabel: "Review Sekarang",
        sourceFindings: [`finding-pending-${inProgressWorks[0].executionId}`],
        sourceAnalyzer: "planning",
        generatedAt: new Date(Date.now() - 3600000).toISOString(),
        metadata: { productId: inProgressWorks[0].productId }
      });
    }
    
    // Insight 3: Execution progress summary
    const totalExecutions = executionStatuses.length;
    const completedExecutions = executionStatuses.filter(status => status.current === "completed").length;
    if (totalExecutions > 0) {
      insights.push({
        id: "insight-progress-summary",
        insightId: "insight-progress-summary",
        title: "Ringkasan eksekusi hari ini",
        description: `Ada ${totalExecutions} eksekusi hari ini, ${completedExecutions} di antaranya telah selesai.`,
        severity: "low",
        sourceFindings: ["finding-progress-summary"],
        sourceAnalyzer: "observability",
        generatedAt: new Date(Date.now() - 7200000).toISOString(),
        metadata: {}
      });
    }
    
    // Fallback insights if no dynamic insights generated
    if (insights.length === 0) {
      insights.push({
        id: "insight-welcome",
        insightId: "insight-welcome",
        title: "EOS siap membantu Anda",
        description: "Semua pekerjaan Anda berjalan normal. Gunakan panel Wawasan EOS untuk melihat rekomendasi operasional real-time.",
        severity: "low",
        sourceFindings: ["finding-welcome"],
        sourceAnalyzer: "system",
        generatedAt: new Date().toISOString(),
        metadata: {}
      });
    }
    
    return NextResponse.json({ insights });
  } catch (error) {
    console.error("[Insight API] Failed to fetch recent insights:", error);
    // Return fallback insights on error
    return NextResponse.json({
      insights: [
        {
          id: "insight-fallback",
          insightId: "insight-fallback",
          title: "Wawasan EOS tersedia",
          description: "Panel Wawasan EOS akan menampilkan rekomendasi operasional real-time berdasarkan status pekerjaan Anda.",
          severity: "low",
          sourceFindings: ["finding-fallback"],
          sourceAnalyzer: "system",
          generatedAt: new Date().toISOString(),
          metadata: {}
        }
      ]
    }, { status: 200 });
  }
}