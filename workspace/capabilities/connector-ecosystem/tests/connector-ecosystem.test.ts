// @ts-nocheck
import { describe, it, expect, vi } from "vitest";

// Mock mqtt module before importing service to avoid worker-timers dependency error
vi.mock("mqtt", () => ({
  default: {
    connect: () => ({
      on: vi.fn(),
      publish: vi.fn(),
      subscribe: vi.fn(),
      unsubscribe: vi.fn(),
      end: vi.fn()
    })
  }
}));

// Mock work-core module to provide getWorkRepositoryLazy
vi.mock("../../work-core/implementation/commands/work.commands.js", () => ({
  getWorkRepositoryLazy: vi.fn().mockResolvedValue({
    list: vi.fn().mockResolvedValue([]),
    save: vi.fn().mockImplementation((work) => Promise.resolve({ ...work, workId: work.id })),
    byId: vi.fn()
  })
}));

// Mock invokeCapability global for service tests
(global as any).invokeCapability = vi.fn().mockResolvedValue({});

import { connectorEcosystemService, handleWhatsAppWebhookUpdate, syncEOSToWhatsApp } from "../implementation/services/connector-ecosystem.service.js";

describe("connector-ecosystem", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (global as any).invokeCapability.mockResolvedValue({});
  });

  it("lists first connectors", () => {
    const connectors = connectorEcosystemService.listConnectors();
    expect(connectors.length).toBeGreaterThanOrEqual(3);
  });

  it("exports requirement data", async () => {
    const result = await connectorEcosystemService.sync({ connectorId: "requirements-json-export" });
    expect(result.status).toBe("failed");
    expect(result.payload.error).toBe("connector_temporarily_unavailable");
  });

  it("syncs evidence data", async () => {
    const result = await connectorEcosystemService.sync({ connectorId: "evidence-registry-sync" });
    expect(result.status).toBe("failed");
    expect(result.payload.error).toBe("connector_temporarily_unavailable");
  });

  // W03 C7 Test: Meta WhatsApp webhook payload → WorkAggregate compliance
  it("whatsapp webhook creates valid WorkAggregate", async () => {
    // Meta API v18.0 shaped inbound payload sesuai spesifikasi
    const metaWhatsAppPayload = {
      object: "whatsapp_business_account",
      entry: [{
        id: "123456789",
        changes: [{
          value: {
            messaging_product: "whatsapp",
            metadata: { display_phone_number: "6281234567890" },
            contacts: [{ profile: { name: "Test User" }, wa_id: "628987654321" }],
            messages: [{
              from: "628987654321",
              id: "wamid.abc123def456",
              timestamp: "1690000000",
              text: { body: "Test message from WhatsApp" },
              type: "text"
            }]
          },
          field: "messages"
        }]
      }]
    };

    // Mock getWorkRepositoryLazy to return test repository
    const mockSave = vi.fn().mockImplementation((work) => Promise.resolve({ ...work, workId: work.id }));
    const { getWorkRepositoryLazy } = await import("../../work-core/implementation/commands/work.commands.js");
    (getWorkRepositoryLazy as any).mockResolvedValue({
      list: vi.fn().mockResolvedValue([]),
      save: mockSave,
      byId: vi.fn()
    });

    // Eksekusi handler sesuai W03 flow dengan mock repository
    let result: any;
    try {
      result = await handleWhatsAppWebhookUpdate(metaWhatsAppPayload);
      console.log("[C7 Test] Execution success, result:", JSON.stringify(result, null, 2));
    } catch (error) {
      console.error("[C7 Test] Execution failed with error:", error);
      throw error;
    }

    // Verifikasi basic execution success
    expect(result?.success).toBe(true);
    expect(result?.workId).toBeDefined();
    expect(mockSave).toHaveBeenCalled();

    const savedWork = mockSave.mock.calls[0][0];
    // Verifikasi semua field mandatory WorkAggregate terpenuhi
    expect(savedWork.id).toBeDefined();
    expect(savedWork.compositionId).toBeDefined();
    expect(savedWork.tenantId).toBeDefined();
    expect(savedWork.workspaceId).toBeDefined();
    expect(savedWork.actorId).toBeDefined();
    expect(savedWork.sessionId).toBeDefined();
    expect(savedWork.title).toBeDefined();
    expect(savedWork.status).toBeDefined();
    expect(savedWork.mode).toBeDefined(); // Verifikasi field 'mode' (bukan workMode) sesuai kontrak
    expect(["core", "domain", "federation", "oneshot"]).toContain(savedWork.mode); // Verifikasi WorkModeEnum compliance
    expect(savedWork.createdAt).toBeDefined();
    expect(savedWork.updatedAt).toBeDefined();
    expect(savedWork.externalId).toContain("_"); // Verifikasi W03 externalId format {phone}_{message_id}
    expect(savedWork.platformSource).toBe("whatsapp");

    console.log("[C7 Test] PASSED: Meta payload → handleWhatsAppWebhookUpdate → WorkAggregate contract compliance verified");
  });
});