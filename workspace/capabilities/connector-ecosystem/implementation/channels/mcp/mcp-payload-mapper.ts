// @ts-nocheck
import { z } from "zod";
import { getNow } from "@repo/core-kernel";
import {
  createTenantId,
  createWorkspaceId,
  createActorId,
  createSessionId,
  createDeviceId,
  createWorkId
} from "@repo/contracts-core";
import {
  ExecutionEnvelope,
  ExecutionEnvelopeSchema
} from "../../contracts/connector-ecosystem.contracts.js";
import { safeRecordEvidence } from "../../../../work-core/implementation/utils/index.js";

/**
 * EOS-360-002: MCP Payload ke ExecutionEnvelope Context Mapping Function
 * Mengkonversi raw MCP payload (dari AI agent/tool call) ke EOS ExecutionEnvelope yang valid
 * Menjaga semua field yang diperlukan untuk governance, tenant isolation, dan traceability
 * Tidak ada bypass: semua validasi yang sama dengan API call tetap berlaku
 * 
 * OWNERSHIP CORRECTION: Dipindahkan dari investment-compliance ke connector-ecosystem
 * sesuai dengan Dependency Direction Principle - ini adalah transformasi protokol universal,
 * bukan semantik khusus domain investment compliance.
 */
export function mapMcpPayloadToExecutionEnvelope(mcpPayload: {
	mcp_session_id: string;
	agent_role: string;
	tenant_context: string;
	workspace_context: string;
	device_identifier: string;
	logical_work_id?: string;
	intent_payload: Record<string, unknown>;
	correlation_id?: string;
}): ExecutionEnvelope {
	const generateUuid = (): string => {
		return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
			const r = Math.random() * 16 | 0;
			const v = c === 'x' ? r : (r & 0x3 | 0x8);
			return v.toString(16);
		});
	};

	const tenantId = createTenantId(mcpPayload.tenant_context);
	const workspaceId = createWorkspaceId(mcpPayload.workspace_context);
	const deviceId = createDeviceId(mcpPayload.device_identifier);
	const sessionId = createSessionId(mcpPayload.mcp_session_id);
	
	const logicalWorkId = mcpPayload.logical_work_id 
		? createWorkId(mcpPayload.logical_work_id) 
		: createWorkId(`work-${generateUuid()}`);

	const executionEnvelope: ExecutionEnvelope = {
		schemaVersion: "1.0.0",
		eventId: generateUuid(),
		logicalWorkId: typeof logicalWorkId === 'string' ? logicalWorkId : (logicalWorkId as any).id || String(logicalWorkId),
		deviceId: typeof deviceId === 'string' ? deviceId : (deviceId as any).id || String(deviceId),
		tenantId: typeof tenantId === 'string' ? tenantId : (tenantId as any).id || String(tenantId),
		workspaceId: typeof workspaceId === 'string' ? workspaceId : (workspaceId as any).id || String(workspaceId),
		sessionId: typeof sessionId === 'string' ? sessionId : (sessionId as any).id || String(sessionId),
		intent: {
			type: "compliance-case.create",
			payload: mcpPayload.intent_payload
		},
		correlationId: mcpPayload.correlation_id || generateUuid(),
		issuedAt: getNow().toISOString(),
		expiresAt: new Date(getNow().getTime() + 24 * 60 * 60 * 1000).toISOString()
	};

	const validated = ExecutionEnvelopeSchema.safeParse(executionEnvelope);
	if (!validated.success) {
		throw new Error(`[connector-ecosystem.mapMcpPayload] MCP payload validation failed: ${validated.error.issues.map(i => i.message).join(", ")}`);
	}

	safeRecordEvidence({
		capability: "connector-ecosystem",
		command: "mcp-payload-mapped",
		work_id: logicalWorkId,
		actor_id: `mcp-agent:${mcpPayload.agent_role}`,
		tenant_id: tenantId,
		workspace_id: workspaceId,
		session_id: sessionId,
		timestamp: getNow().toISOString(),
		mcpEventId: executionEnvelope.eventId,
		mcpCorrelationId: executionEnvelope.correlationId
	});

	return executionEnvelope;
}

/**
 * EOS-360-002: Ekstrak input command dari ExecutionEnvelope untuk compatibility dengan execute() flow
 * Memastikan input dari MCP memiliki struktur yang sama persis dengan input dari API
 * 
 * OWNERSHIP CORRECTION: Dipindahkan dari investment-compliance ke connector-ecosystem
 */
export function extractCommandInputFromEnvelope(envelope: ExecutionEnvelope): Record<string, unknown> {
	const payload = envelope.intent.payload as Record<string, unknown>;
	
	return {
		...payload,
		sessionId: envelope.sessionId,
		workId: envelope.logicalWorkId,
		workspaceId: envelope.workspaceId,
		actorId: envelope.deviceId,
		tenantId: envelope.tenantId,
	};
}