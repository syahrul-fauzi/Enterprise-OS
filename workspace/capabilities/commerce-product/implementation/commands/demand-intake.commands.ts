// @ts-nocheck
import { randomUUID } from "crypto";
import { getNow } from "../../../../packages/core/kernel/src/time/time.provider.ts";

const listings = new Map();

const ProductListingRepository = {
  async save(listing) {
    listings.set(listing.id, listing);
    return listing;
  },
  
  async byId(id) {
    return listings.get(id);
  },
  
  async list() {
    return Array.from(listings.values());
  },
  
  async query(filter) {
    return Array.from(listings.values()).filter(listing => {
      return Object.entries(filter).every(([key, value]) => listing[key] === value);
    });
  }
};

export const demandIntakeCommands = {
  "demand-intake.create": async (input, context) => {
    const listingId = randomUUID();
    const now = getNow();
    
    const listing = {
      id: listingId,
      tenantId: context.tenant_id,
      workspaceId: context.workspace_id,
      actorId: context.actor_id,
      category: input.category || "spare-part-recovery",
      title: input.title,
      description: input.description,
      price: input.price,
      sku: input.sku,
      stockQuantity: input.stockQuantity || 1,
      status: "submitted",
      createdAt: now,
      updatedAt: now,
      workId: input.workId || `work-demand-${listingId}`
    };
    
    await ProductListingRepository.save(listing);
    
    return {
      listing,
      workId: listing.workId,
      faceProjection: {
        view: "demand-intake",
        state: "submitted",
        listingId: listing.id
      }
    };
  },

  "demand.list": async (input, context) => {
    const allDemands = await ProductListingRepository.list();
    return { demands: allDemands, count: allDemands.length };
  }
};

export { ProductListingRepository };