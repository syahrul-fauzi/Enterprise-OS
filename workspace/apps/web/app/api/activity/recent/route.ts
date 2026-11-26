import { NextResponse } from "next/server";
import { InvocationEvidence } from "@repo/core-runtime/invocation-evidence";
import { ExecutionStatusRepository } from "@repo/core-runtime/execution-status";

export async function GET(request: Request) {
  try {
    // Get all execution statuses from ExecutionStatusRepository
    const executionStatuses = await ExecutionStatusRepository.getAllStatus();
    
    // Get all invocation records from InvocationEvidence
    const invocationRecords = InvocationEvidence.records;
    
    // Combine and transform into activity items
    const activities = [
      // Transform execution statuses into activity items
      ...executionStatuses.map((status) => ({
        id: `execution-${status.executionId}`,
        type: `execution-${status.current}`,
        description: `Eksekusi ${status.productId || "default"} berstatus ${status.current}`,
        timestamp: status.updatedAt,
        actor: status.transitions[status.transitions.length - 1]?.actor,
        workId: status.productId
      })),
      // Transform invocation records into activity items
      ...invocationRecords.map((record, index) => ({
        id: `invocation-${index}`,
        type: "invocation",
        description: `Invokasi ${record.action} untuk ${record.data?.capabilityId || "kemampuan"}`,
        timestamp: record.timestamp,
        actor: record.actorId,
        workId: record.workId
      }))
    ];
    
    return NextResponse.json({ activities });
  } catch (error) {
    console.error("[Activity API] Failed to fetch recent activity:", error);
    return NextResponse.json({ activities: [] }, { status: 500 });
  }
}