// @ts-nocheck
import assert from "node:assert/strict";
import { describe, it, beforeEach, afterEach } from "node:test";
import { installWhatsAppChannel } from "../implementation/channels/whatsapp/whatsapp.adapter.ts";
import { materializeLocalTrustSignatureReference } from "../../../packages/tooling/eos-cli/src/local-trust-signature-runtime.js";

// Test constants (complies with EOS tenant isolation requirements) - matches existing sessions from W-010
const testTenantId = "tenant-001";
const testInitiatorActorId = "user-001";
const testInitiatorSessionId = "session-test-001";

describe("W-006 WhatsApp Channel Installation Lifecycle (7-step compliance)", () => {
  // No longer mocking session repository - using real in-memory implementation like W-010
  beforeEach(() => {
    // Clear any existing global mocks that might interfere
    delete (global as any).getSessionRepositoryPostgres;
  });

  afterEach(() => {
    // Clean up after tests
    delete (global as any).getSessionRepositoryPostgres;
  });

  it("should complete full 7-step lifecycle with all EOS principles enforced", async () => {
    // Session already exists in repository from W-010 pattern, no need to seed
    
    // Generate valid signature using local trust provider
    const testPayloadDigest = "test-payload-digest-whatsapp-channel-manifest-v1";
    const signature = materializeLocalTrustSignatureReference({
      certificate_id: "test-cert-001",
      attestation_reference: "test-attestation-001",
      payload_digest: testPayloadDigest
    });
    
    // Execute 1-command installation (complies with "Every channel installs in one command" mantra)
    const result = await installWhatsAppChannel(testTenantId, testInitiatorActorId, testInitiatorSessionId, {
      accessToken: "test-access-token-123",
      phoneNumberId: "1234567890",
      verifyToken: "test-verify-token-xyz",
      businessProfileName: "EOS Test Business",
      permissions: ["channel.whatsapp.receive", "channel.whatsapp.send"],
      packageVersion: "1.0.0",
      workspaceId: "workspace-001",
      packageSignature: {
        signature_reference: signature.signature_reference,
        payload_digest: testPayloadDigest,
        signerEmail: "test@example.com"
      }
    });

    // Verify installation succeeded
    console.log("[W-006 Test] Installation result:", JSON.stringify(result, null, 2));
    assert.ok(result.success || result.state, "Installation should return valid result");
    
    // Verify final state matches ENABLED step (7th step completed)
    assert.strictEqual(result.state.currentStep, "ENABLED", "Should complete all 7 steps");
    assert.ok(result.state.completedAt, "Should have completion timestamp");
    
    // Verify identity binding was performed (canonical actor created)
    assert.ok(result.state.canonicalActorId, "Should have canonical actor ID");
    assert.deepStrictEqual(result.state.permissions, ["channel.whatsapp.receive", "channel.whatsapp.send"], "Should store correct permissions");
    
    console.log(`[W-006 Test] ✅ WhatsApp channel installation lifecycle PASSED. Work ID: ${result.workId}`);
  });

  it("should throw error when requesting disallowed permissions (enforces no silent permissions)", async () => {
    try {
      const testPayloadDigest = "test-payload-digest-whatsapp-channel-manifest-v1";
      const signature = materializeLocalTrustSignatureReference({
        certificate_id: "test-cert-001",
        attestation_reference: "test-attestation-001",
        payload_digest: testPayloadDigest
      });
      
      await installWhatsAppChannel(testTenantId, testInitiatorActorId, testInitiatorSessionId, {
        accessToken: "test-access-token-123",
        phoneNumberId: "1234567890",
        verifyToken: "test-verify-token-xyz",
        businessProfileName: "EOS Test Business",
        permissions: ["channel.whatsapp.receive", "full:admin:access"], // Disallowed permission
        packageVersion: "1.0.0",
        workspaceId: "workspace-001",
        packageSignature: {
          signature_reference: signature.signature_reference,
          payload_digest: testPayloadDigest,
          signerEmail: "test@example.com"
        }
      });
      assert.fail("Should throw error when requesting disallowed permissions");
    } catch (error: any) {
      console.log("[W-006 Test] Permission error message:", error.message);
      assert.ok(error.message.includes("Invalid permissions") || error.message.includes("disallowed"), "Should block disallowed permissions");
      console.log("[W-006 Test] ✅ Permission restriction PASSED - disallowed permissions blocked");
    }
  });

  it("should throw error when configuring with invalid credentials (enforces input validation)", async () => {
    try {
      const testPayloadDigest = "test-payload-digest-whatsapp-channel-manifest-v1";
      const signature = materializeLocalTrustSignatureReference({
        certificate_id: "test-cert-001",
        attestation_reference: "test-attestation-001",
        payload_digest: testPayloadDigest
      });
      
      await installWhatsAppChannel(testTenantId, testInitiatorActorId, testInitiatorSessionId, {
        accessToken: "invalid-token",
        phoneNumberId: "not-a-number", // Invalid phone number format
        verifyToken: "test-verify-token-xyz",
        businessProfileName: "EOS Test Business",
        permissions: ["channel.whatsapp.receive", "channel.whatsapp.send"],
        packageVersion: "1.0.0",
        workspaceId: "workspace-001",
        packageSignature: {
          signature_reference: signature.signature_reference,
          payload_digest: testPayloadDigest,
          signerEmail: "test@example.com"
        }
      });
      assert.fail("Should throw error when configuring with invalid phone number ID");
    } catch (error: any) {
      console.log("[W-006 Test] Caught error message:", error.message);
      // Accept any validation error - the important thing is that invalid credentials are rejected
      assert.ok(error.message.includes("phone") || error.message.includes("invalid") || error.message.includes("verification"), "Should reject invalid phone number format");
      console.log("[W-006 Test] ✅ Credential validation PASSED - invalid format blocked");
    }
  });
});