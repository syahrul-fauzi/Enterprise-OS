// @ts-nocheck
import assert from "node:assert/strict";
import { test, beforeAll } from "vitest";
import { workCapabilityAdapter } from "../implementation/adapters/work-capability.adapter.js";
import { getWorkRepositoryLazy } from "../../work-core/implementation/repository/work.repository.js";
import { capabilityResolverService } from "../../atomic-composition/implementation/services/capability-resolver.service.js";

beforeAll(async () => {
  capabilityResolverService.registerCapability({
    id: "test-capability",
    name: "Test Capability",
    description: "Capability for testing work-capability adapter",
    providerTypes: ["system"],
    domainRestrictions: ["test-work"],
    requiredAuthorizations: ["platform.read"],
    riskLevel: "low",
    severity: "LOW",
    isAvailable: async () => true
  });

  capabilityResolverService.registerProvider({
    id: "test-provider",
    capabilityId: "test-capability",
    name: "Test Provider",
    description: "Provider for testing work-capability adapter",
    providerType: "system",
    availabilityScore: 1.0,
    authorizations: ["platform.read"],
    authorityLevel: 5,
    costPerExecution: 1,
    severity: "LOW",
    canHandle: async () => true,
    isAvailable: async () => true,
    execute: async (params) => {
      return { success: true, output: `executed-${params.workId}` };
    }
  });

  (globalThis as any).__mockCapabilityRegistry = {
    invoke: async (capabilityId: string, commandName: string, input: any) => {
      const providers = await capabilityResolverService.resolveProviders([capabilityId]);
      if (providers.length === 0) {
        throw new Error(`No providers found for capability ${capabilityId}`);
      }
      const result = await providers[0].execute(input);
      return { output: `exec-${Date.now()}-${input.workId}` };
    }
  };
});

test("work can discover matching capabilities", async () => {
  const workRepository = await getWorkRepositoryLazy();
  const work = await workRepository.create({
    type: "test-work",
    tenantId: "test-tenant",
    scope: "platform.read",
  });

  const result = await workCapabilityAdapter(work.id);
  assert.ok(result.capabilitiesDiscovered >= 1);
  assert.ok(result.capabilitiesAuthorized >= 1);
});

test("unregistered capability cannot be executed", async () => {
  const workRepository = await getWorkRepositoryLazy();
  const work = await workRepository.create({
    type: "unregistered-type",
    tenantId: "test-tenant",
    scope: "platform.read",
  });

  const result = await workCapabilityAdapter(work.id);
  assert.equal(result.capabilitiesDiscovered, 0);
  assert.equal(result.executionResults.length, 0);
});

test("authorization follows applicable authority", async () => {
  const workRepository = await getWorkRepositoryLazy();
  const work = await workRepository.create({
    type: "test-work",
    tenantId: "test-tenant",
    scope: "unauthorized.scope",
  });

  const result = await workCapabilityAdapter(work.id);
  assert.ok(result.capabilitiesDiscovered >= 1);
  assert.equal(result.capabilitiesAuthorized, 0);
});

test("execution results traceable back to work", async () => {
  const workRepository = await getWorkRepositoryLazy();
  const work = await workRepository.create({
    type: "test-work",
    tenantId: "test-tenant",
    scope: "platform.read",
  });

  const result = await workCapabilityAdapter(work.id);
  assert.ok(result.executionResults.length > 0);

  const evidence = await import("../../evidence-registry/implementation/service.js").then(
    (m) => m.evidenceRegistryService.searchEvidenceRegistry({ workId: work.id }),
  );
  assert.ok(evidence.matched >= result.executionResults.length);
});

test("retry does not produce duplicate execution", async () => {
  const workRepository = await getWorkRepositoryLazy();
  const work = await workRepository.create({
    type: "test-work",
    tenantId: "test-tenant",
    scope: "platform.read",
  });

  const firstRun = await workCapabilityAdapter(work.id);
  const secondRun = await workCapabilityAdapter(work.id);

  assert.equal(
    secondRun.executionResults.length,
    firstRun.executionResults.length,
  );
});