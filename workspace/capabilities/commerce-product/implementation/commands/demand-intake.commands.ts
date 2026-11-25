import { randomUUID } from "crypto";
import { productListingCommands } from "./product-listing.commands.js";
import { SessionRepositoryInMemory, getSessionRepositoryPostgres } from "../../../identity/implementation/repositories/index.js";
import {
	safeRecordEvidence
} from "../../../work-core/implementation/utils/index.js";

const sessionRepositoryPromise = (process.env.NODE_ENV === 'test' || !process.env.POSTGRES_CONNECTION_STRING && !process.env.DATABASE_URL) 
  ? Promise.resolve(SessionRepositoryInMemory) 
  : getSessionRepositoryPostgres();

export const demandIntakeCommands = {
  "demand-intake.create": async (input: any, context: any) => {
    const sessionRepo = await sessionRepositoryPromise;
    const session = await sessionRepo.byId(context.session_id);
    if (!session || session.revokedAt !== null) {
      throw new Error("[demand-intake.create] Invalid or revoked session - authentication violation");
    }

    const listingId = randomUUID();
    const workId = input.workId || `work-demand-${listingId}`;
    
    const result = await productListingCommands["product-listing.create"].execute({
      title: input.title,
      description: input.description,
      price: input.price || 1,
      sku: input.sku || `DEMAND-${listingId.slice(0, 8).toUpperCase()}`,
      category: input.category || "spare-part-recovery",
      stockQuantity: input.stockQuantity || 1,
      sessionId: context.session_id || input.sessionId,
      workId: workId
    }, context);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "demand-intake.create",
      work_id: workId,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      timestamp: new Date().toISOString(),
      sessionId: context.session_id,
      evidence_type: "demand_created",
      input: { title: input.title, category: input.category },
      output: { demandId: result.listing.id }
    });
    
    return {
      demand: result.listing,
      workId: result.workId,
      faceProjection: result.faceProjection
    };
  },

  "demand.list": async (input: any, context: any) => {
    const sessionRepo = await sessionRepositoryPromise;
    const session = await sessionRepo.byId(context.session_id);
    if (!session || session.revokedAt !== null) {
      throw new Error("[demand.list] Invalid or revoked session - authentication violation");
    }

    const { ProductListingRepository } = await import("../repository/product-listing.repository.js");
    const allDemands = await ProductListingRepository.listByTenant(context.tenant_id);
    
    await safeRecordEvidence({
      workspace_id: session.workspaceId,
      capability: "commerce-product",
      command: "demand.list",
      work_id: `demand-list-${Date.now()}`,
      tenant_id: context.tenant_id,
      actor_id: session.actorId,
      timestamp: new Date().toISOString(),
      sessionId: context.session_id,
      evidence_type: "demand_list",
      input: {},
      output: { count: allDemands.length }
    });
    
    return allDemands;
  }
};