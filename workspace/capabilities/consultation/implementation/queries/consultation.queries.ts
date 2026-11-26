// @ts-nocheck
import { z } from "zod";
import { ConsultationId, SessionId, WorkId, UserId, TenantId, WorkspaceId } from "../../../packages/contracts-core/src/identity.contracts.js";
import { ConsultationRepositoryPostgres } from "../repositories/consultation.repository.js";
import { SessionRepositoryPostgres } from "../../identity/implementation/repositories/session.repository.js";
import { WorkRepositoryPostgres, getWorkRepositoryPostgres } from "../../work-core/implementation/repository/work-postgres.repository.js";
import { initIdentitySchema, SessionRepositoryInMemory, getSessionRepositoryPostgres } from "../../identity/implementation/repositories/index.js";
import { getNow } from "../../../packages/core/kernel/src/time/time.provider.js";
import { CreateConsultationWithContextSchema } from "../schemas/consultation.schemas.js";

// Inisialisasi repository dilakukan di dalam setiap fungsi execute() karena getWorkRepositoryPostgres() adalah async

export const GetConsultationQuerySchema = z.object({
  consultationId: ConsultationId
});

export const ListConsultationsQuerySchema = z.object({
  sessionId: SessionId.optional(),
  workId: WorkId.optional(),
  tenantId: TenantId.optional(),
  status: z.enum(["draft", "active", "resolved", "closed"]).optional(),
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0)
});

export const SearchConsultationsQuerySchema = z.object({
  query: z.string(),
  tenantId: TenantId.optional(),
  limit: z.number().int().min(1).max(100).default(20)
});

export const getConsultation = {
  name: "consultation.get",
  capability: "consultation",
  input: GetConsultationQuerySchema,
  output: z.object({
    id: ConsultationId,
    title: z.string(),
    description: z.string(),
    userNeed: z.string(),
    workId: WorkId,
    sessionId: SessionId,
    status: z.string(),
    priority: z.string().optional(),
    founder: UserId.optional(),
    ownership: z.string().optional(),
    businessType: z.string().optional(),
    domicile: z.string().optional(),
    kbli: z.string().optional(),
    seriesId: z.string().optional(),
    createdAt: z.string(),
    updatedAt: z.string()
  }),
  async execute(input) {
    const parsed = GetConsultationQuerySchema.parse(input);
    const { consultationId } = parsed;

    const consultation = await ConsultationRepositoryPostgres.getById(consultationId);
    if (!consultation) {
      throw new Error(`[consultation.get] Consultation not found: ${consultationId}`);
    }

    // CORE-001: Verifikasi bahwa workId masih valid di core Work primitive
    const { getWorkRepositoryPostgres } = await import("../../../work-core/implementation/repository/work-postgres.repository.js");
    const workRepository = await getWorkRepositoryPostgres();
    const coreWork = await workRepository.getById(consultation.workId);
    if (!coreWork) {
      throw new Error(`[consultation.get] Core Work not found for consultation - boundary violation`);
    }

    return consultation;
  }
};

export const listConsultations = {
  name: "consultation.list",
  capability: "consultation",
  input: ListConsultationsQuerySchema,
  output: z.array(z.object({
    id: ConsultationId,
    title: z.string(),
    status: z.string(),
    workId: WorkId,
    sessionId: SessionId,
    createdAt: z.string()
  })),
  async execute(input) {
    const parsed = ListConsultationsQuerySchema.parse(input);
    const { sessionId, workId, tenantId, status, limit, offset } = parsed;

    const filters = {};
    if (sessionId) filters.sessionId = sessionId;
    if (workId) filters.workId = workId;
    if (tenantId) filters.tenantId = tenantId;
    if (status) filters.status = status;

    const consultations = await ConsultationRepositoryPostgres.search(filters, limit, offset);

    // CORE-001: Filter hanya consultation yang workId-nya masih valid di core Work primitive
    const { getWorkRepositoryPostgres } = await import("../../../work-core/implementation/repository/work-postgres.repository.js");
    const workRepository = await getWorkRepositoryPostgres();
    const validConsultations = [];
    for (const consultation of consultations) {
      const coreWork = await workRepository.getById(consultation.workId);
      if (coreWork) {
        validConsultations.push(consultation);
      }
    }

    return validConsultations;
  }
};

export const listConsultationsBySession = {
  name: "consultation.listBySession",
  capability: "consultation",
  input: z.object({
    sessionId: SessionId,
    limit: z.number().int().min(1).max(100).default(20),
    offset: z.number().int().min(0).default(0)
  }),
  output: z.array(z.object({
    id: ConsultationId,
    title: z.string(),
    status: z.string(),
    createdAt: z.string()
  })),
  async execute(input) {
    const parsed = z.object({
      sessionId: SessionId,
      limit: z.number().int().min(1).max(100).default(20),
      offset: z.number().int().min(0).default(0)
    }).parse(input);
    const { sessionId, limit, offset } = parsed;

    const session = await SessionRepositoryPostgres.byId(sessionId);
    if (!session || session.revokedAt !== null) {
      throw new Error("[consultation.listBySession] Invalid or revoked session - authentication violation");
    }

    const consultations = await ConsultationRepositoryPostgres.search({ sessionId }, limit, offset);

    // CORE-001: Filter hanya consultation yang workId-nya masih valid di core Work primitive
    const { getWorkRepositoryPostgres } = await import("../../../work-core/implementation/repository/work-postgres.repository.js");
    const workRepository = await getWorkRepositoryPostgres();
    const validConsultations = [];
    for (const consultation of consultations) {
      const coreWork = await workRepository.getById(consultation.workId);
      if (coreWork) {
        validConsultations.push(consultation);
      }
    }

    return validConsultations;
  }
};

export const listConsultationsByWork = {
  name: "consultation.listByWork",
  capability: "consultation",
  input: z.object({
    workId: WorkId,
    limit: z.number().int().min(1).max(100).default(20),
    offset: z.number().int().min(0).default(0)
  }),
  output: z.array(z.object({
    id: ConsultationId,
    title: z.string(),
    status: z.string(),
    sessionId: SessionId,
    createdAt: z.string()
  })),
  async execute(input) {
    const parsed = z.object({
      workId: WorkId,
      limit: z.number().int().min(1).max(100).default(20),
      offset: z.number().int().min(0).default(0)
    }).parse(input);
    const { workId, limit, offset } = parsed;

    // CORE-001: Verifikasi bahwa workId valid di core Work primitive
    const { getWorkRepositoryPostgres } = await import("../../../work-core/implementation/repository/work-postgres.repository.js");
    const workRepository = await getWorkRepositoryPostgres();
    const coreWork = await workRepository.getById(workId);
    if (!coreWork) {
      throw new Error("[consultation.listByWork] Core Work not found - boundary violation");
    }

    const consultations = await ConsultationRepositoryPostgres.search({ workId }, limit, offset);
    return consultations;
  }
};

export const searchConsultations = {
  name: "consultation.search",
  capability: "consultation",
  input: SearchConsultationsQuerySchema,
  output: z.array(z.object({
    id: ConsultationId,
    title: z.string(),
    status: z.string(),
    relevance: z.number()
  })),
  async execute(input) {
    const parsed = SearchConsultationsQuerySchema.parse(input);
    const { query, tenantId, limit } = parsed;

    const filters = {};
    if (tenantId) filters.tenantId = tenantId;

    const consultations = await ConsultationRepositoryPostgres.search(filters, limit, 0);
    // Simple relevance scoring based on query match
    const scored = consultations.map(c => ({
      ...c,
      relevance: c.title.toLowerCase().includes(query.toLowerCase()) ? 1.0 : 0.5
    }));

    return scored.sort((a, b) => b.relevance - a.relevance);
  }
};

export const getConsultationStatus = {
  name: "consultation.getStatus",
  capability: "consultation",
  input: z.object({
    consultationId: ConsultationId
  }),
  output: z.object({
    id: ConsultationId,
    status: z.enum(["draft", "active", "resolved", "closed"]),
    lastUpdated: z.string()
  }),
  async execute(input) {
    const parsed = z.object({
      consultationId: ConsultationId
    }).parse(input);
    const { consultationId } = parsed;

    const consultation = await ConsultationRepositoryPostgres.getById(consultationId);
    if (!consultation) {
      throw new Error(`[consultation.getStatus] Consultation not found: ${consultationId}`);
    }

    return {
      id: consultation.id,
      status: consultation.status,
      lastUpdated: consultation.updatedAt
    };
  }
};