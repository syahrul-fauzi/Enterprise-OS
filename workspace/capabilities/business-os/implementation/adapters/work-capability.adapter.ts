import { getWorkRepositoryLazy } from "../../../work-core/implementation/repository/work.repository.js";
import { capabilityResolverService } from "../../../atomic-composition/implementation/services/capability-resolver.service.js";
import { securityHardeningService } from "../../../security-hardening/implementation/service.js";
import { evidenceRegistryService } from "../../../evidence-registry/implementation/service.js";

async function invokeCapability<Output = unknown>(
  capability: string,
  commandName: string,
  input: unknown
): Promise<Output> {
  const mockReg = (globalThis as any).__mockCapabilityRegistry;
  if (mockReg && typeof mockReg.invoke === "function") {
    console.log(`[work-capability-adapter] Menggunakan MOCK capabilityRegistry dari globalThis`);
    const res = await mockReg.invoke(capability, commandName, input as never);
    return res.output;
  }

  const loaded = await import("@repo/core-kernel");
  const reg = (loaded as { capabilityRegistry?: { invoke?: (...args: unknown[]) => Promise<{ output: Output }> } }).capabilityRegistry;
  if (typeof reg?.invoke !== "function") {
    throw new Error(`[WORK CAPABILITY ADAPTER] capabilityRegistry.invoke unavailable for ${capability}.${commandName}`);
  }
  const res = await reg.invoke(capability, commandName, input as never);
  return res.output;
}

export async function workCapabilityAdapter(workId: string, context: any = {}) {
  const workRepository = await getWorkRepositoryLazy();
  const work = await workRepository.getById(workId);
  if (!work) throw new Error(`Work not found: ${workId}`);

  const capabilities = await capabilityResolverService.getCapabilitiesForDomain(work.type);

  const authorizedCapabilities = capabilities.filter((cap) =>
    securityHardeningService.validateAuthorization({
      capabilityId: cap.id,
      workId,
      scope: work.scope,
    }),
  );

  const executionResults = [];
  for (const cap of authorizedCapabilities) {
    const executionId = await invokeCapability(
      cap.id,
      "execute",
      { workId, ...context },
    );

    const evidence = await evidenceRegistryService.recordEvidence({
      workId,
      actorId: "system",
      tenantId: work.tenantId,
      type: "capability-execution",
      payload: {
        capabilityId: cap.id,
        executionId,
        status: "completed",
      },
      timestamp: new Date().toISOString(),
    });

    executionResults.push({ executionId, evidence });
  }

  await workRepository.update(workId, {
    status: "executed",
    capabilitiesExecuted: executionResults.length,
  });

  return {
    workId,
    capabilitiesDiscovered: capabilities.length,
    capabilitiesAuthorized: authorizedCapabilities.length,
    executionResults,
  };
}