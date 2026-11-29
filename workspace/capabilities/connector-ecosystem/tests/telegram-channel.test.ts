import { describe, it, expect, beforeEach, vi } from "vitest";
import { SessionRepositoryInMemory } from "../../identity/implementation/repositories/session.inmemory.js";

const testTenantId = "tenant-001";
const testInitiatorActorId = "user-001";
const testInitiatorSessionId = "session-test-001";

// Mock session repository
vi.mock("../../identity/implementation/repositories/session.repository.js", () => ({
  getSessionRepositoryPostgres: vi.fn(() => ({
    getById: async (sessionId) => {
      return SessionRepositoryInMemory.byId(sessionId);
    }
  }))
}));

// Import service SETELAH SEMUA mock diterapkan
const { createPackageInstallationLifecycle } = await import("../implementation/services/package-installer.service.js");

describe("telegram channel", () => {
  beforeEach(async () => {
    // Seed session langsung ke dalam in-memory store
    await SessionRepositoryInMemory.save({
      id: testInitiatorSessionId,
      userId: "user-001",
      actorId: "user-001",
      tenantId: testTenantId,
      workspaceId: "workspace-001",
      productId: "test",
      actorLabel: "Test User",
      isAgent: false,
      issuedAt: new Date(),
      expiresAt: new Date(Date.now() + 3600000),
      revokedAt: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  });

  it("completes full 7-step installation lifecycle", async () => {
    const installer = createPackageInstallationLifecycle(
      testTenantId,
      testInitiatorActorId,
      testInitiatorSessionId,
      "workspace-001",
      {
        monthly_budget: 1000,
        max_per_execution: 100
      }
    );

    installer.setPackageManifest({
      id: "telegram-channel",
      kind: "channel",
      version: "1.0.0",
      name: "Telegram Channel",
      implementation: {
        adapter: "telegram-channel-adapter",
        version: "1.0.0",
        entry: "telegram-channel.adapter.js"
      }
    });

    installer.setAllowedPermissions(["channel:send", "channel:receive"]);

    const discoverResult = await installer.discover("1.0.0");
    console.log("[TEST] discoverResult:", discoverResult);
    expect(discoverResult.success).toBe(true);

    const verifyResult = await installer.verify({
      signerEmail: "publisher@eos.local",
      signature_reference: "test-signature-ref",
      payload_digest: "test-payload-digest"
    });
    console.log("[TEST] verifyResult:", verifyResult);
    expect(verifyResult.success).toBe(true);

    const installResult = await installer.install();
    console.log("[TEST] installResult:", installResult);
    expect(installResult.success).toBe(true);

    const configureResult = await installer.configure({
      externalEntityId: "telegram-bot-123"
    });
    console.log("[TEST] configureResult:", configureResult);
    expect(configureResult.success).toBe(true);

    const bindActorResult = await installer.bindActor(
      "telegram-user-456",
      "actor-001",
      async () => ({ valid: true })
    );
    console.log("[TEST] bindActorResult:", bindActorResult);
    expect(bindActorResult.success).toBe(true);

    const authorizeResult = await installer.authorize(["channel:send", "channel:receive"]);
    console.log("[TEST] authorizeResult:", authorizeResult);
    expect(authorizeResult.success).toBe(true);

    const finalResult = await installer.verifyAndEnable();
    console.log("[TEST] finalResult:", finalResult);
    expect(finalResult.success).toBe(true);
  });
});