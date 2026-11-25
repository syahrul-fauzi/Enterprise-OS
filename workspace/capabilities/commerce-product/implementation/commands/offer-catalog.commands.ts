// @ts-nocheck
import { randomUUID } from "node:crypto";
import { SessionRepositoryInMemory, getSessionRepositoryPostgres } from "../../../identity/implementation/repositories/index.ts";
import {
	safeRecordEvidence
} from "../../../work-core/implementation/utils/index.ts";

const sessionRepository = (process.env.NODE_ENV === 'test' || !process.env.POSTGRES_CONNECTION_STRING && !process.env.DATABASE_URL) 
  ? SessionRepositoryInMemory 
  : getSessionRepositoryPostgres();

const offers = new Map();
const OfferRepository = {
  async save(offer) { offers.set(offer.id, offer); return offer; },
  async byId(id) { return offers.get(id); },
  async listAll() { return Array.from(offers.values()); },
  async listByTenant(tenantId) { return Array.from(offers.values()).filter(o => o.tenantId === tenantId); }
};

const OFFER_TEMPLATES = {
  O1: {
    code: "O1",
    name: "Reverse Engineering — Basic",
    description: "3D scanning + geometry reconstruction for simple parts",
    basePrice: 5000000,
    complexityMultiplier: 1.0,
    leadTimeDays: 7
  },
  O2: {
    code: "O2",
    name: "Reverse Engineering — Standard",
    description: "3D scanning + CAD model + material analysis",
    basePrice: 12000000,
    complexityMultiplier: 1.5,
    leadTimeDays: 14
  },
  O3: {
    code: "O3",
    name: "Reverse Engineering — Advanced",
    description: "Full engineering analysis + FEA simulation + manufacturing drawing",
    basePrice: 25000000,
    complexityMultiplier: 2.0,
    leadTimeDays: 28
  },
  O4: {
    code: "O4",
    name: "Reverse Engineering — Production",
    description: "Tooling design + process optimization + first article inspection",
    basePrice: 50000000,
    complexityMultiplier: 3.0,
    leadTimeDays: 45
  }
};

export const offerCatalogCommands = {
  "offer.calculate": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[offer.calculate] Invalid or revoked session - authentication violation");
    }
    
    const template = OFFER_TEMPLATES[input.offerCode];
    if (!template) throw new Error(`Offer code ${input.offerCode} not found`);
    
    const complexity = input.complexity || 1.0;
    const materialFactor = input.materialFactor || 1.0;
    const leadTimeUrgency = input.leadTimeUrgency || 1.0;
    
    const estimatedPrice = Math.round(
      template.basePrice * 
      template.complexityMultiplier * 
      complexity * 
      materialFactor * 
      leadTimeUrgency
    );
    
    const estimatedLeadTime = Math.round(template.leadTimeDays / leadTimeUrgency);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "offer.calculate",
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { 
        offerCode: input.offerCode, 
        estimatedPrice, 
        estimatedLeadTimeDays: estimatedLeadTime,
        complexity,
        materialFactor,
        leadTimeUrgency
      }
    });
    
    return {
      offerCode: input.offerCode,
      offerName: template.name,
      estimatedPrice,
      estimatedLeadTimeDays: estimatedLeadTime,
      breakdown: {
        basePrice: template.basePrice,
        complexityFactor: template.complexityMultiplier * complexity,
        materialFactor,
        leadTimeFactor: leadTimeUrgency
      },
      faceProjection: { view: "offer-estimate", state: "calculated" }
    };
  },

  "offer.create": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[offer.create] Invalid or revoked session - authentication violation");
    }
    
    const offerId = randomUUID();
    const calculation = input.price && input.leadTimeDays && input.specifications
      ? {
          offerCode: input.offerCode || "O2",
          offerName: OFFER_TEMPLATES[input.offerCode || "O2"]?.name || "Custom Offer",
          estimatedPrice: input.price,
          estimatedLeadTimeDays: input.leadTimeDays,
          breakdown: {
            basePrice: input.price,
            complexityFactor: 1.0,
            materialFactor: 1.0,
            leadTimeFactor: 1.0
          }
        }
      : await offerCatalogCommands["offer.calculate"]({
          offerCode: input.offerCode || "O2",
          complexity: input.complexity || 1.0,
          materialFactor: input.materialFactor || 1.0,
          leadTimeUrgency: input.leadTimeUrgency || 1.0
        }, context);
    
    const offer = {
      id: offerId,
      tenantId: context.tenant_id,
      ...calculation,
      demandId: input.demandId,
      providerId: input.providerId,
      specifications: input.specifications,
      status: "draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await OfferRepository.save(offer);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "offer.create",
      work_id: `offer-${offerId}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { 
        offerId, 
        offerCode: input.offerCode, 
        estimatedPrice: calculation.estimatedPrice,
        demandId: input.demandId,
        providerId: input.providerId,
        status: "draft"
      }
    });
    
    return {
      offer,
      workId: `offer-${offerId}`,
      faceProjection: { view: "offer-detail", state: "created" }
    };
  },

  "offer.list": async (input, context) => {
    const session = await sessionRepository.byId(context.session_id as any);
    if (!session || session.revokedAt !== null) {
      throw new Error("[offer.list] Invalid or revoked session - authentication violation");
    }
    
    const tenantOffers = await OfferRepository.listByTenant(context.tenant_id);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "offer.list",
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      evidence: { count: tenantOffers.length }
    });
    
    return { offers: tenantOffers, count: tenantOffers.length };
  }
};

export { OfferRepository, OFFER_TEMPLATES };