// @ts-nocheck
import assert from "node:assert/strict";
import { providerOnboardingCommands, ProviderRepository } from "../implementation/commands/provider-onboarding.commands.ts";
import { SessionRepositoryInMemory } from "../../identity/implementation/repositories/session.inmemory.js";
import { SessionId } from "@repo/contracts-core";

async function runProviderOnboardingTest() {
  console.log("[COMMSME L2 TEST] Starting provider onboarding test...");
  
  const session = await SessionRepositoryInMemory.create({
    id: SessionId("session-test-l2-001"),
    tenantId: "tenant-test-001",
    workspaceId: "workspace-test-001",
    actorId: "actor-test-001",
    actorLabel: "Test User",
    userId: "user-test-001",
    productId: "commsme.default",
    isAgent: false,
    issuedAt: new Date(),
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    revokedAt: null,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  const context = {
    tenant_id: session.tenantId,
    workspace_id: session.workspaceId,
    actor_id: session.actorId,
    session_id: session.id
  };

  console.log("[COMMSME L2 TEST] Step 1: Register provider...");
  const registerInput = {
    name: "PT Teknik Presisi Indonesia",
    email: "engineering@teknikpresisi.co.id",
    phone: "+62-21-555-1234",
    company: "PT Teknik Presisi Indonesia",
    capabilities: ["reverse-engineering", "3d-scanning", "cnc-machining"]
  };

  const registerResult = await providerOnboardingCommands["provider.register"](registerInput, context);
  assert.ok(registerResult.provider?.id, "Provider harus memiliki id");
  assert.strictEqual(registerResult.provider.verificationStatus, "pending", "Status awal harus pending");
  assert.ok(registerResult.faceProjection, "Harus ada face projection");
  console.log(`[COMMSME L2 TEST] ✅ Provider registered: ${registerResult.provider.id}`);

  console.log("[COMMSME L2 TEST] Step 2: Verify provider persistence...");
  const savedProvider = await ProviderRepository.byId(registerResult.provider.id);
  assert.ok(savedProvider, "Provider harus tersimpan di repository");
  assert.strictEqual(savedProvider.name, registerInput.name, "Nama provider harus cocok");
  console.log(`[COMMSME L2 TEST] ✅ Persistence verified: ${savedProvider.id}`);

  console.log("[COMMSME L2 TEST] Step 3: Verify provider...");
  const verifyInput = { providerId: registerResult.provider.id };
  const verifyResult = await providerOnboardingCommands["provider.verify"](verifyInput, context);
  assert.strictEqual(verifyResult.provider.verificationStatus, "verified", "Status harus menjadi verified");
  console.log(`[COMMSME L2 TEST] ✅ Provider verified: ${verifyResult.provider.verificationStatus}`);

  console.log("[COMMSME L2 TEST] Step 4: Match providers by capability...");
  const matchInput = { requiredCapability: "reverse-engineering" };
  const matchResult = await providerOnboardingCommands["provider.match"](matchInput, context);
  assert.ok(matchResult.matchingProviders.length > 0, "Harus ada provider yang cocok");
  assert.strictEqual(matchResult.matchingProviders[0].verificationStatus, "verified", "Provider yang cocok harus terverifikasi");
  console.log(`[COMMSME L2 TEST] ✅ Found ${matchResult.matchCount} matching providers`);

  console.log("[COMMSME L2 TEST] All L2 tests passed!");
}

runProviderOnboardingTest().catch(err => {
  console.error("[COMMSME L2 TEST] ❌ Test failed:", err);
  process.exit(1);
});