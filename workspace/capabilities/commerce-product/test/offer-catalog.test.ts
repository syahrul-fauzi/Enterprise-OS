// @ts-nocheck
import assert from "node:assert/strict";
import { offerCatalogCommands, OfferRepository, OFFER_TEMPLATES } from "../implementation/commands/offer-catalog.commands.ts";
import { SessionRepositoryInMemory } from "../../identity/implementation/repositories/session.inmemory.js";
import { SessionId } from "@repo/contracts-core";

async function runOfferCatalogTest() {
  console.log("[COMMSME L3 TEST] Starting offer catalog test...");
  
  const session = await SessionRepositoryInMemory.create({
    id: SessionId("session-test-l3-001"),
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

  console.log("[COMMSME L3 TEST] Step 1: Verify all 4 offer templates exist...");
  assert.ok(OFFER_TEMPLATES.O1, "O1 harus ada");
  assert.ok(OFFER_TEMPLATES.O2, "O2 harus ada");
  assert.ok(OFFER_TEMPLATES.O3, "O3 harus ada");
  assert.ok(OFFER_TEMPLATES.O4, "O4 harus ada");
  console.log(`[COMMSME L3 TEST] ✅ All 4 offer templates verified: ${Object.keys(OFFER_TEMPLATES).join(", ")}`);

  console.log("[COMMSME L3 TEST] Step 2: Calculate O1 offer estimate...");
  const o1Input = {
    offerCode: "O1",
    complexity: 1.0,
    materialFactor: 1.0,
    leadTimeUrgency: 1.0
  };
  const o1Result = await offerCatalogCommands["offer.calculate"](o1Input, context);
  assert.strictEqual(o1Result.offerCode, "O1", "Offer code harus O1");
  assert.ok(o1Result.estimatedPrice > 0, "Harga estimasi harus > 0");
  assert.ok(o1Result.estimatedLeadTimeDays > 0, "Lead time harus > 0");
  console.log(`[COMMSME L3 TEST] ✅ O1 calculated: Rp ${o1Result.estimatedPrice.toLocaleString()} / ${o1Result.estimatedLeadTimeDays} hari`);

  console.log("[COMMSME L3 TEST] Step 3: Calculate O3 offer with urgency...");
  const o3Input = {
    offerCode: "O3",
    complexity: 1.5,
    materialFactor: 1.2,
    leadTimeUrgency: 1.5
  };
  const o3Result = await offerCatalogCommands["offer.calculate"](o3Input, context);
  assert.strictEqual(o3Result.offerCode, "O3", "Offer code harus O3");
  assert.ok(o3Result.estimatedPrice > o1Result.estimatedPrice, "O3 harus lebih mahal dari O1");
  assert.ok(o3Result.estimatedLeadTimeDays < OFFER_TEMPLATES.O3.leadTimeDays, "Lead time harus lebih pendek karena urgency");
  console.log(`[COMMSME L3 TEST] ✅ O3 calculated: Rp ${o3Result.estimatedPrice.toLocaleString()} / ${o3Result.estimatedLeadTimeDays} hari`);

  console.log("[COMMSME L3 TEST] Step 4: Create new offer...");
  const createInput = {
    offerCode: "O2",
    complexity: 1.2,
    materialFactor: 1.1,
    leadTimeUrgency: 1.0,
    demandId: "demand-test-001",
    providerId: "provider-test-001"
  };
  const createResult = await offerCatalogCommands["offer.create"](createInput, context);
  assert.ok(createResult.offer?.id, "Offer harus memiliki id");
  assert.strictEqual(createResult.offer.status, "draft", "Status awal harus draft");
  console.log(`[COMMSME L3 TEST] ✅ Offer created: ${createResult.offer.id}`);

  console.log("[COMMSME L3 TEST] Step 5: Verify offer persistence...");
  const savedOffer = await OfferRepository.byId(createResult.offer.id);
  assert.ok(savedOffer, "Offer harus tersimpan di repository");
  assert.strictEqual(savedOffer.offerCode, "O2", "Offer code harus cocok");
  console.log(`[COMMSME L3 TEST] ✅ Persistence verified: ${savedOffer.id}`);

  console.log("[COMMSME L3 TEST] Step 6: List all offers...");
  const listResult = await offerCatalogCommands["offer.list"]({}, context);
  assert.ok(listResult.offers.length > 0, "Harus ada daftar penawaran");
  assert.strictEqual(listResult.count, listResult.offers.length, "Jumlah harus cocok");
  console.log(`[COMMSME L3 TEST] ✅ Listed ${listResult.count} offers`);

  console.log("[COMMSME L3 TEST] All L3 tests passed!");
}

runOfferCatalogTest().catch(err => {
  console.error("[COMMSME L3 TEST] ❌ Test failed:", err);
  process.exit(1);
});