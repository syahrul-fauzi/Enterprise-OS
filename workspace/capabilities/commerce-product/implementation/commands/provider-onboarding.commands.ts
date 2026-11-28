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
      p.verificationStatus === "active" &&
      p.tenantId === tenantId
    );
  },
  async updateStatus(providerId, newStatus, reason, actorId) {
    const provider = await this.byId(providerId);
    if (!provider) throw new Error("Provider not found");
    
    const validTransitions = {
      "invited": ["onboarding_enabled"],
      "onboarding_enabled": ["pending_verification", "invited"],
      "pending_verification": ["verified", "rejected"],
      "verified": ["active", "suspended"],
      "active": ["suspended"],
      "suspended": ["active", "rejected"],
      "rejected": []
    };
    
    if (!validTransitions[provider.verificationStatus]?.includes(newStatus)) {
      throw new Error(`Invalid status transition: ${provider.verificationStatus} → ${newStatus}`);
    }
    
    const previousStatus = provider.verificationStatus;
    provider.verificationStatus = newStatus;
    provider.updatedAt = new Date().toISOString();
    provider.statusHistory = provider.statusHistory || [];
    provider.statusHistory.push({
      from: previousStatus,
      to: newStatus,
      reason,
      actorId,
      timestamp: new Date().toISOString()
    });
    
    await this.save(provider);
    return provider;
  }
};

export const providerOnboardingCommands = {
  "provider.invite": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[provider.invite] Invalid or revoked session - authentication violation");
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
      verificationStatus: "invited",
      onboardingControl: "OFF",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      statusHistory: []
    };
    await ProviderRepository.save(provider);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "provider.invite",
      work_id: `provider-onboarding-${providerId}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { providerId, name: input.name, company: input.company, verificationStatus: "invited", onboardingControl: "OFF" }
    });
    
    return {
      provider,
      workId: `provider-onboarding-${providerId}`,
      faceProjection: { view: "provider-profile", state: "invited" }
    };
  },

  "provider.set-onboarding-control": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[provider.set-onboarding-control] Invalid or revoked session - authentication violation");
    }

    const provider = await ProviderRepository.byId(input.providerId);
    if (!provider) throw new Error("Provider not found");
    if (provider.tenantId !== context.tenant_id) throw new Error("Tenant isolation violation: cannot access provider from another tenant");
    
    const previousControl = provider.onboardingControl;
    const newControl = input.control || (input.enabled ? "ON" : "OFF");
    provider.onboardingControl = newControl;
    
    if (newControl === "ON" && provider.verificationStatus === "invited") {
      await ProviderRepository.updateStatus(input.providerId, "onboarding_enabled", "Onboarding control enabled", session.actorId);
    } else if (newControl === "OFF" && provider.verificationStatus === "onboarding_enabled") {
      await ProviderRepository.updateStatus(input.providerId, "invited", "Onboarding control disabled", session.actorId);
    }
    
    provider.updatedAt = new Date().toISOString();
    await ProviderRepository.save(provider);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "provider.set-onboarding-control",
      work_id: `provider-onboarding-${input.providerId}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { providerId: input.providerId, previousControl, newControl, reason: input.reason }
    });
    
    return {
      provider,
      faceProjection: { view: "provider-profile", state: `onboarding-${newControl.toLowerCase()}` }
    };
  },

  "provider.register": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[provider.register] Invalid or revoked session - authentication violation");
    }

    const provider = await ProviderRepository.byId(input.providerId);
    if (!provider) throw new Error("Provider not found");
    if (provider.tenantId !== context.tenant_id) throw new Error("Tenant isolation violation: cannot access provider from another tenant");
    if (provider.onboardingControl !== "ON") throw new Error("Onboarding is disabled for this provider");
    
    provider.name = input.name || provider.name;
    provider.email = input.email || provider.email;
    provider.phone = input.phone || provider.phone;
    provider.company = input.company || provider.company;
    provider.capabilities = input.capabilities || provider.capabilities || [];
    provider.updatedAt = new Date().toISOString();
    await ProviderRepository.save(provider);
    
    const updatedProvider = await ProviderRepository.updateStatus(
      input.providerId, 
      "pending_verification", 
      "Provider registration submitted", 
      context.session_id
    );
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "provider.register",
      work_id: `provider-onboarding-${input.providerId}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { providerId: input.providerId, verificationStatus: "pending_verification" }
    });
    
    return {
      provider: updatedProvider,
      workId: `provider-onboarding-${input.providerId}`,
      faceProjection: { view: "provider-profile", state: "registration_submitted" }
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
    
    const updatedProvider = await ProviderRepository.updateStatus(
      input.providerId, 
      "verified", 
      input.reason || "Provider identity verified", 
      context.session_id
    );
    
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
      provider: updatedProvider,
      faceProjection: { view: "provider-profile", state: "verified" }
    };
  },

  "provider.activate": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[provider.activate] Invalid or revoked session - authentication violation");
    }

    const provider = await ProviderRepository.byId(input.providerId);
    if (!provider) throw new Error("Provider not found");
    if (provider.tenantId !== context.tenant_id) throw new Error("Tenant isolation violation: cannot access provider from another tenant");
    
    const updatedProvider = await ProviderRepository.updateStatus(
      input.providerId, 
      "active", 
      input.reason || "Provider operational activation approved", 
      context.session_id
    );
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "provider.activate",
      work_id: `provider-onboarding-${input.providerId}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { providerId: input.providerId, verificationStatus: "active" }
    });
    
    return {
      provider: updatedProvider,
      faceProjection: { view: "provider-profile", state: "active" }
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