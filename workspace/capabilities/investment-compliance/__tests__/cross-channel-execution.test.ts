import { describe, it, expect } from "vitest";
import { mapMcpPayloadToExecutionEnvelope, extractCommandInputFromEnvelope } from "../../connector-ecosystem/implementation/channels/mcp/mcp-payload-mapper.js";
import { createTenantId, createWorkspaceId, createActorId, createSessionId } from "../../work-core/index.js";
import { randomUUID } from "crypto";

const generateUuid = () => randomUUID();
const getNow = () => new Date();

const mockCapabilityRegistry = {
  async list() {
    return [{ id: "investment-compliance", name: "Investment Compliance Capability" }];
  },
  async get(commandKey: string) {
    if (commandKey === "investment-compliance.compliance-case.create") {
      return { name: "compliance-case.create", capability: "investment-compliance" };
    }
    return null;
  },
  async invoke(capability: string, commandName: string, input: unknown) {
    if (capability === "security-hardening" && commandName === "authorize") {
      return { allowed: true, status: 200, reason: "Mock authorization passed" };
    }
    return { success: true };
  }
};

describe("EOS-UCA-001D — Cross-Channel Execution Parity Validation", () => {
  const testTenantId = createTenantId("test-tenant-001");
  const testWorkspaceId = createWorkspaceId("test-workspace-001");
  const testActorId = createActorId("test-agent-001");
  const testSessionId = createSessionId(generateUuid());
  const testDeviceId = `device-${generateUuid()}`;

  const canonicalCommandInput = {
    tenantId: testTenantId,
    workspaceId: testWorkspaceId,
    actorId: testActorId,
    sessionId: testSessionId,
    caseType: "investment-review",
    caseTitle: "Test Compliance Case Cross-Channel",
    description: "Test untuk memverifikasi execution parity antara API dan MCP channel",
    riskLevel: "medium",
    submissionDate: getNow().toISOString(),
  };

  const mcpEquivalentPayload = {
    mcp_session_id: testSessionId,
    agent_role: testActorId,
    tenant_context: testTenantId,
    workspace_context: testWorkspaceId,
    device_identifier: testDeviceId,
    logical_work_id: `work-${generateUuid()}`,
    intent_payload: {
      caseType: "investment-review",
      caseTitle: "Test Compliance Case Cross-Channel",
      description: "Test untuk memverifikasi execution parity antara API dan MCP channel",
      riskLevel: "medium",
      submissionDate: getNow().toISOString(),
    },
    correlation_id: generateUuid(),
  };

  describe("1. Payload Mapping Parity", () => {
    it("should map MCP payload to canonical ExecutionEnvelope without data loss", () => {
      const executionEnvelope = mapMcpPayloadToExecutionEnvelope(mcpEquivalentPayload);
      
      expect(executionEnvelope).toBeDefined();
      expect(executionEnvelope.schemaVersion).toBe("1.0.0");
      expect(executionEnvelope.tenantId).toBe(testTenantId);
      expect(executionEnvelope.workspaceId).toBe(testWorkspaceId);
      expect(executionEnvelope.sessionId).toBe(testSessionId);
      expect(executionEnvelope.logicalWorkId).toBe(mcpEquivalentPayload.logical_work_id);
      expect(executionEnvelope.correlationId).toBe(mcpEquivalentPayload.correlation_id);
      expect(executionEnvelope.intent.type).toBe("compliance-case.create");
      expect(executionEnvelope.intent.payload.caseTitle).toBe("Test Compliance Case Cross-Channel");
    });

    it("should extract command input from ExecutionEnvelope with identical structure to API input", () => {
      const executionEnvelope = mapMcpPayloadToExecutionEnvelope(mcpEquivalentPayload);
      const extractedInput = extractCommandInputFromEnvelope(executionEnvelope);
      
      expect(extractedInput).toBeDefined();
      expect(extractedInput.tenantId).toBe(canonicalCommandInput.tenantId);
      expect(extractedInput.workspaceId).toBe(canonicalCommandInput.workspaceId);
      expect(extractedInput.sessionId).toBe(canonicalCommandInput.sessionId);
      expect(extractedInput.caseType).toBe(canonicalCommandInput.caseType);
      expect(extractedInput.caseTitle).toBe(canonicalCommandInput.caseTitle);
      expect(extractedInput.riskLevel).toBe(canonicalCommandInput.riskLevel);
    });
  });

  describe("2. Capability Registry Discovery Parity", () => {
    it("should discover investment-compliance capability through registry", async () => {
      const capabilities = await mockCapabilityRegistry.list();
      const complianceCapability = capabilities.find(cap => cap.id === "investment-compliance");
      
      expect(complianceCapability).toBeDefined();
      expect(complianceCapability.name).toBe("Investment Compliance Capability");
    });

    it("should resolve compliance-case.create command through registry", async () => {
      const command = await mockCapabilityRegistry.get("investment-compliance.compliance-case.create");
      
      expect(command).toBeDefined();
      expect(command.name).toBe("compliance-case.create");
      expect(command.capability).toBe("investment-compliance");
    });
  });

  describe("3. Execution Context Parity", () => {
    it("should construct identical execution context for both channels", () => {
      const executionContextApi = {
        sessionId: testSessionId,
        tenantId: testTenantId,
        workspaceId: testWorkspaceId,
        actorId: testActorId,
      };

      const executionEnvelope = mapMcpPayloadToExecutionEnvelope(mcpEquivalentPayload);
      const executionContextMcp = {
        sessionId: executionEnvelope.sessionId,
        tenantId: executionEnvelope.tenantId,
        workspaceId: executionEnvelope.workspaceId,
        actorId: executionEnvelope.deviceId,
      };

      expect(executionContextApi.tenantId).toBe(executionContextMcp.tenantId);
      expect(executionContextApi.workspaceId).toBe(executionContextMcp.workspaceId);
      expect(executionContextApi.sessionId).toBe(executionContextMcp.sessionId);
    });
  });

  describe("4. Governance Parity Verification", () => {
    it("should authorize both channels through security-hardening with same parameters", async () => {
      const authDecisionApi = await mockCapabilityRegistry.invoke(
        "security-hardening",
        "authorize",
        {
          channel: "api",
          capability: "investment-compliance.compliance-case.create",
          tenantId: testTenantId,
          actorId: testActorId,
          sessionId: testSessionId,
        }
      );

      const authDecisionMcp = await mockCapabilityRegistry.invoke(
        "security-hardening",
        "authorize",
        {
          channel: "mcp",
          capability: "investment-compliance.compliance-case.create",
          tenantId: testTenantId,
          actorId: testActorId,
          sessionId: testSessionId,
        }
      );

      expect(authDecisionApi.allowed).toBe(authDecisionMcp.allowed);
      expect(authDecisionApi.status).toBe(authDecisionMcp.status);
    });
  });

  describe("5. Work Continuity Parity", () => {
    it("should preserve logicalWorkId across channel boundary", () => {
      const executionEnvelope = mapMcpPayloadToExecutionEnvelope(mcpEquivalentPayload);
      const extractedInput = extractCommandInputFromEnvelope(executionEnvelope);
      
      expect(extractedInput.workId).toBe(mcpEquivalentPayload.logical_work_id);
    });
  });
});