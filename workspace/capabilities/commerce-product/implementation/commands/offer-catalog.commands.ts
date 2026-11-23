// @ts-nocheck
import { randomUUID } from "node:crypto";

const offers = new Map();
const OfferRepository = {
  async save(offer) { offers.set(offer.id, offer); return offer; },
  async byId(id) { return offers.get(id); },
  async listAll() { return Array.from(offers.values()); }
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
    const offerId = randomUUID();
    const calculation = await offerCatalogCommands["offer.calculate"](input, context);
    
    const offer = {
      id: offerId,
      ...calculation,
      demandId: input.demandId,
      providerId: input.providerId,
      status: "draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await OfferRepository.save(offer);
    
    return {
      offer,
      workId: `offer-${offerId}`,
      faceProjection: { view: "offer-detail", state: "created" }
    };
  },

  "offer.list": async (input, context) => {
    const allOffers = await OfferRepository.listAll();
    return {
      offers: allOffers,
      count: allOffers.length,
      faceProjection: { view: "offer-catalog", state: "listed" }
    };
  }
};

export { OfferRepository, OFFER_TEMPLATES };