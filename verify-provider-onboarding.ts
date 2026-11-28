// @ts-nocheck
import assert from "node:assert/strict";
import { providerOnboardingCommands, ProviderRepository } from "./workspace/capabilities/commerce-product/implementation/commands/provider-onboarding.commands.ts";
import { SessionRepositoryInMemory } from "./workspace/capabilities/identity/implementation/repositories/session.inmemory.js";
import { SessionId } from "@repo/contracts-core";

async function createTestSession(tenantId = "tenant-test-001") {
  return await SessionRepositoryInMemory.create({
    id: SessionId(`session-${tenantId}-${Date.now()}`),
    tenantId,
    workspaceId: `workspace-${tenantId}-001`,
    actorId: `actor-${tenantId}-001`,
    actorLabel: "Test User",
    userId: `user-${tenantId}-001`,
    productId: "commsme.default",
    isAgent: false,
    issuedAt: new Date(),
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    revokedAt: null,
    createdAt: new Date(),
    updatedAt: new Date()
  });
}

async function runVerification() {
  console.log("[P2 VERIFICATION] Starting Controlled Provider Onboarding independent verification...");
  
  const session = await createTestSession();
  const context = {
    tenant_id: session.tenantId,
    workspace_id: session.workspaceId,
    actor_id: session.actorId,
    session_id: session.id
  };

  console.log("\n[CRITERION 1] Testing dual parameter support (control string + enabled boolean)...");
  
  const inviteInput = { name: "PT Test Provider", email: "test@provider.co.id", company: "PT Test Provider" };
  const inviteResult = await providerOnboardingCommands["provider.invite"](inviteInput, context);
  const providerId = inviteResult.provider.id;
  assert.strictEqual(inviteResult.provider.verificationStatus, "invited", "Initial status should be invited");
  
  await providerOnboardingCommands["provider.set-onboarding-control"]({ providerId, enabled: true, reason: "Enable onboarding using boolean parameter" }, context);
  const afterBooleanEnable = await ProviderRepository.byId(providerId);
  assert.strictEqual(afterBooleanEnable.verificationStatus, "onboarding_enabled", "Status should transition to onboarding_enabled using boolean parameter");
  assert.strictEqual(afterBooleanEnable.onboardingControl, "ON", "onboardingControl should be ON");
  
  await providerOnboardingCommands["provider.set-onboarding-control"]({ providerId, control: "OFF", reason: "Disable onboarding using string parameter" }, context);
  const afterStringDisable = await ProviderRepository.byId(providerId);
  assert.strictEqual(afterStringDisable.verificationStatus, "invited", "Status should transition back to invited using string parameter");
  assert.strictEqual(afterStringDisable.onboardingControl, "OFF", "onboardingControl should be OFF");
  
  await providerOnboardingCommands["provider.set-onboarding-control"]({ providerId, enabled: true, reason: "Re-enable onboarding using boolean parameter" }, context);
  const afterBooleanReEnable = await ProviderRepository.byId(providerId);
  assert.strictEqual(afterBooleanReEnable.verificationStatus, "onboarding_enabled", "Status should transition to onboarding_enabled again using boolean parameter");
  console.log("[CRITERION 1] ✅ Dual parameter support works correctly for both formats");

  console.log("\n[CRITERION 2] Testing valid status transitions and invalid transition rejection...");
  
  const registerInput = { providerId, name: "PT Test Provider", email: "test@provider.co.id", phone: "+62-21-555-0000", company: "PT Test Provider", capabilities: ["test-capability"] };
  await providerOnboardingCommands["provider.register"](registerInput, context);
  const afterRegister = await ProviderRepository.byId(providerId);
  assert.strictEqual(afterRegister.verificationStatus, "pending_verification", "Status should transition to pending_verification");
  
  await providerOnboardingCommands["provider.verify"]({ providerId }, context);
  const afterVerify = await ProviderRepository.byId(providerId);
  assert.strictEqual(afterVerify.verificationStatus, "verified", "Status should transition to verified");
  
  await providerOnboardingCommands["provider.activate"]({ providerId, reason: "Verification complete" }, context);
  const afterActivate = await ProviderRepository.byId(providerId);
  assert.strictEqual(afterActivate.verificationStatus, "active", "Status should transition to active");
  
  try {
    await ProviderRepository.updateStatus(providerId, "invited", "Invalid transition test", context.actor_id);
    assert.fail("Invalid transition should be rejected");
  } catch (error) {
    assert.ok(error.message.includes("Invalid status transition"), "Should throw invalid transition error");
    console.log("[CRITERION 2] ✅ Invalid transition correctly rejected");
  }
  
  console.log("[CRITERION 2] ✅ All valid status transitions work correctly");

  console.log("\n[CRITERION 3] Testing ON/OFF onboarding control...");
  
  const session2 = await createTestSession("tenant-test-002");
  const context2 = { tenant_id: session2.tenantId, workspace_id: session2.workspaceId, actor_id: session2.actorId, session_id: session2.id };
  
  const inviteInput2 = { name: "PT Blocked Provider", email: "blocked@provider.co.id", company: "PT Blocked Provider" };
  const inviteResult2 = await providerOnboardingCommands["provider.invite"](inviteInput2, context2);
  const providerId2 = inviteResult2.provider.id;
  
  try {
    const registerInput2 = { providerId: providerId2, name: "PT Blocked Provider", email: "blocked@provider.co.id", phone: "+62-21-555-1111", company: "PT Blocked Provider", capabilities: ["blocked-cap"] };
    await providerOnboardingCommands["provider.register"](registerInput2, context2);
    assert.fail("Registration should be blocked when onboardingControl is OFF");
  } catch (error) {
    assert.ok(error.message.includes("Onboarding is disabled for this provider"), "Should throw onboarding disabled error");
    console.log("[CRITERION 3] ✅ Registration correctly blocked when onboardingControl is OFF");
  }
  
  await providerOnboardingCommands["provider.set-onboarding-control"]({ providerId: providerId2, enabled: true, reason: "Enable onboarding for test" }, context2);
  const registerInput2 = { providerId: providerId2, name: "PT Blocked Provider", email: "blocked@provider.co.id", phone: "+62-21-555-1111", company: "PT Blocked Provider", capabilities: ["blocked-cap"] };
  const registerResult2 = await providerOnboardingCommands["provider.register"](registerInput2, context2);
  assert.ok(registerResult2.provider, "Registration should succeed when onboardingControl is ON");
  console.log("[CRITERION 3] ✅ Registration succeeds when onboardingControl is ON");

  console.log("\n[CRITERION 4] Testing audit history recording...");
  
  const provider = await ProviderRepository.byId(providerId);
  assert.ok(provider.statusHistory.length >= 5, "Status history should have at least 5 entries");
  const lastHistoryEntry = provider.statusHistory[provider.statusHistory.length - 1];
  assert.ok(lastHistoryEntry.from, "History entry should have 'from' status");
  assert.ok(lastHistoryEntry.to, "History entry should have 'to' status");
  assert.ok(lastHistoryEntry.actorId, "History entry should have actorId");
  assert.ok(lastHistoryEntry.timestamp, "History entry should have timestamp");
  assert.ok(lastHistoryEntry.reason, "History entry should have reason");
  console.log("[CRITERION 4] ✅ Audit history recorded with all required fields");

  console.log("\n[CRITERION 5] Testing findByCapability filtering only active providers...");
  
  const matchResult = await providerOnboardingCommands["provider.match"]({ requiredCapability: "test-capability" }, context);
  console.log(`[DEBUG] Matching providers: ${JSON.stringify(matchResult.matchingProviders.map(p => ({id: p.id, status: p.verificationStatus, caps: p.capabilities})))}`);
  assert.strictEqual(matchResult.matchingProviders.length, 1, "Only active providers should be returned");
  assert.strictEqual(matchResult.matchingProviders[0].verificationStatus, "active", "Matching provider must be active");
  
  const matchResult2 = await providerOnboardingCommands["provider.match"]({ requiredCapability: "blocked-cap" }, context2);
  assert.strictEqual(matchResult2.matchingProviders.length, 0, "Pending verification providers should not be returned");
  console.log("[CRITERION 5] ✅ findByCapability correctly filters only active providers");

  console.log("\n[CRITERION 6] Testing tenant isolation...");
  
  const listResult = await providerOnboardingCommands["provider.list"]({}, context);
  assert.strictEqual(listResult.count, 1, "Tenant 1 should only see its own provider");
  assert.strictEqual(listResult.providers[0].id, providerId, "Tenant 1 should see its own provider");
  
  const listResult2 = await providerOnboardingCommands["provider.list"]({}, context2);
  assert.strictEqual(listResult2.count, 1, "Tenant 2 should only see its own provider");
  assert.strictEqual(listResult2.providers[0].id, providerId2, "Tenant 2 should see its own provider");
  
  assert.notStrictEqual(providerId, providerId2, "Providers from different tenants should have different IDs");
  console.log("[CRITERION 6] ✅ Tenant isolation correctly maintained - each tenant only sees its own providers");

  console.log("\n✅ ALL P2 VERIFICATION CRITERIA PASSED!");
  console.log("\nVerification Summary:");
  console.log("  - Criterion 1: Dual parameter support works correctly ✅");
  console.log("  - Criterion 2: Status transitions work correctly ✅");
  console.log("  - Criterion 3: ON/OFF onboarding control functional ✅");
  console.log("  - Criterion 4: Audit history complete ✅");
  console.log("  - Criterion 5: Capability filtering correct ✅");
  console.log("  - Criterion 6: Tenant isolation maintained ✅");
  
  return { all_passed: true };
}

runVerification().catch(err => {
  console.error("\n[P2 VERIFICATION] ❌ Verification failed:", err);
  process.exit(1);
});