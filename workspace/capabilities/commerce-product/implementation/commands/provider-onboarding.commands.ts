// @ts-nocheck
import { randomUUID } from "node:crypto";
import { SessionRepositoryInMemory, getSessionRepositoryPostgres } from "../../../identity/implementation/repositories/index.ts";
import {
	safeRecordEvidence
} from "../../../work-core/implementation/utils/index.ts";

const providers = new Map();
const sessionRepository = (process.env.NODE_ENV === 'test' || !process.env.POSTGRES_CONNECTION_STRING && !process.env.DATABASE_URL) 
  ? SessionRepositoryInMemory 
  : getSessionRepositoryPostgres();

const ProviderRepository = {
  async save(provider) { providers.set(provider.id, provider); return provider; },
  async byId(id) { return providers.get(id); },
  async listAll() { return Array.from(providers.values()); },
  async listByTenant(tenantId) { return Array.from(providers.values()).filter(p => p.tenantId === tenantId); },
  async findByCapability(capability, tenantId) {
    return Array.from(providers.values()).filter(p => 
      p.capabilities?.includes(capability) && 
      p.verificationStatus === "verified" &&
      p.tenantId === tenantId
    );
  }
};

export const providerOnboardingCommands = {
  "provider.register": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[provider.register] Invalid or revoked session - authentication violation");
    }

    const providerId = randomUUID();
    const provider = {
      id: providerId,
      tenantId: context.tenant_id,
      name: input.name,
      email: input.email,
      phone: input.phone,
      company: input.company,
      capabilities: input.capabilities || [],
      verificationStatus: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await ProviderRepository.save(provider);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "provider.register",
      work_id: `provider-onboarding-${providerId}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { providerId, name: input.name, company: input.company, verificationStatus: "pending" }
    });
    
    return {
      provider,
      workId: `provider-onboarding-${providerId}`,
      faceProjection: { view: "provider-profile", state: "registered" }
    };
  },

  "provider.verify": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[provider.verify] Invalid or revoked session - authentication violation");
    }

    const provider = await ProviderRepository.byId(input.providerId);
    if (!provider) throw new Error("Provider not found");
    if (provider.tenantId !== context.tenant_id) throw new Error("Tenant isolation violation: cannot access provider from another tenant");
    
    provider.verificationStatus = "verified";
    provider.updatedAt = new Date().toISOString();
    await ProviderRepository.save(provider);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "provider.verify",
      work_id: `provider-onboarding-${input.providerId}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { providerId: input.providerId, verificationStatus: "verified" }
    });
    
    return {
      provider,
      faceProjection: { view: "provider-profile", state: "verified" }
    };
  },

  "provider.match": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[provider.match] Invalid or revoked session - authentication violation");
    }

    const matchingProviders = await ProviderRepository.findByCapability(input.requiredCapability, context.tenant_id);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "provider.match",
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { requiredCapability: input.requiredCapability, matchCount: matchingProviders.length }
    });
    
    return {
      matchingProviders,
      matchCount: matchingProviders.length,
      faceProjection: { view: "provider-matching", state: "completed" }
    };
  },

  "provider.list": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[provider.list] Invalid or revoked session - authentication violation");
    }

    const allProviders = await ProviderRepository.listByTenant(context.tenant_id);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "provider.list",
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { count: allProviders.length }
    });
    
    return { providers: allProviders, count: allProviders.length };
  }
};

export { ProviderRepository };