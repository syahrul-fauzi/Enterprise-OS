// @ts-nocheck
import { randomUUID } from "node:crypto";

const providers = new Map();
const ProviderRepository = {
  async save(provider) { providers.set(provider.id, provider); return provider; },
  async byId(id) { return providers.get(id); },
  async listAll() { return Array.from(providers.values()); },
  async findByCapability(capability) {
    return Array.from(providers.values()).filter(p => p.capabilities?.includes(capability) && p.verificationStatus === "verified");
  }
};

export const providerOnboardingCommands = {
  "provider.register": async (input, context) => {
    const providerId = randomUUID();
    const provider = {
      id: providerId,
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
    return {
      provider,
      workId: `provider-onboarding-${providerId}`,
      faceProjection: { view: "provider-profile", state: "registered" }
    };
  },

  "provider.verify": async (input, context) => {
    const provider = await ProviderRepository.byId(input.providerId);
    if (!provider) throw new Error("Provider not found");
    provider.verificationStatus = "verified";
    provider.updatedAt = new Date().toISOString();
    await ProviderRepository.save(provider);
    return {
      provider,
      faceProjection: { view: "provider-profile", state: "verified" }
    };
  },

  "provider.match": async (input, context) => {
    const matchingProviders = await ProviderRepository.findByCapability(input.requiredCapability);
    return {
      matchingProviders,
      matchCount: matchingProviders.length,
      faceProjection: { view: "provider-matching", state: "completed" }
    };
  },

  "provider.list": async (input, context) => {
    const allProviders = Array.from(providers.values());
    return { providers: allProviders, count: allProviders.length };
  }
};

export { ProviderRepository };