import { capabilityRegistry } from "../../../capability-registry/implementation/capability-registry.js";
import { consultationRepository } from "../repository/consultation.repository.js";
import type { CapabilityCommand } from "../../../capability-registry/implementation/types/capability-types.js";
import type { ConsultationStatus } from "../contracts/consultation.contracts.js";

export const initiateHandoff: CapabilityCommand = {
  kind: "command",
  name: "consultation.initiateHandoff",
  version: "1.0.0",
  capability: "consultation",
  description: "Initiates a handoff between agent and human for a consultation",
  async execute(input: {
    consultationId: string;
    targetRole: "human" | "agent";
    handoffReason: string;
    contextSummary?: string;
  }) {
    const consultation = await consultationRepository.getById(input.consultationId);
    if (!consultation) {
      throw new Error(`[consultation.initiateHandoff] Consultation not found: ${input.consultationId}`);
    }

    const handoffStatus: ConsultationStatus = input.targetRole === "human" ? "WAITING_FOR_HUMAN" : "HANDOFF";
    
    const updatedConsultation = await consultationRepository.updateStatus(
      input.consultationId,
      handoffStatus,
      {
        handoffInitiatedAt: new Date().toISOString(),
        handoffTargetRole: input.targetRole,
        handoffReason: input.handoffReason,
        contextSummary: input.contextSummary || "",
      }
    );

    await capabilityRegistry.invoke("evidence-registry", "evidence.record", {
      workId: consultation.workId,
      capability: "consultation",
      command: "consultation.initiateHandoff",
      input: {
        consultationId: input.consultationId,
        targetRole: input.targetRole,
        handoffReason: input.handoffReason,
      },
      output: {
        status: handoffStatus,
        handoffInitiated: true,
      },
    });

    return {
      consultationId: input.consultationId,
      newStatus: handoffStatus,
      handoffInitiated: true,
      handoffInitiatedAt: new Date().toISOString(),
    };
  },
};

export const acceptHandoff: CapabilityCommand = {
  kind: "command",
  name: "consultation.acceptHandoff",
  version: "1.0.0",
  capability: "consultation",
  description: "Accepts a pending handoff from another party",
  async execute(input: {
    consultationId: string;
    acceptingParty: "human" | "agent";
  }) {
    const consultation = await consultationRepository.getById(input.consultationId);
    if (!consultation) {
      throw new Error(`[consultation.acceptHandoff] Consultation not found: ${input.consultationId}`);
    }

    const validHandoffStatuses: ConsultationStatus[] = ["HANDOFF", "WAITING_FOR_HUMAN"];
    if (!validHandoffStatuses.includes(consultation.status)) {
      throw new Error(`[consultation.acceptHandoff] Invalid status for handoff acceptance: ${consultation.status}`);
    }

    const newStatus: ConsultationStatus = input.acceptingParty === "agent" ? "ACTIVE" : "IN_PROGRESS";
    
    const updatedConsultation = await consultationRepository.updateStatus(
      input.consultationId,
      newStatus,
      {
        handoffAcceptedAt: new Date().toISOString(),
        acceptingParty: input.acceptingParty,
      }
    );

    await capabilityRegistry.invoke("evidence-registry", "evidence.record", {
      workId: consultation.workId,
      capability: "consultation",
      command: "consultation.acceptHandoff",
      input: {
        consultationId: input.consultationId,
        acceptingParty: input.acceptingParty,
      },
      output: {
        status: newStatus,
        handoffAccepted: true,
      },
    });

    return {
      consultationId: input.consultationId,
      newStatus: newStatus,
      handoffAccepted: true,
      handoffAcceptedAt: new Date().toISOString(),
    };
  },
};

export const completeHandoff: CapabilityCommand = {
  kind: "command",
  name: "consultation.completeHandoff",
  version: "1.0.0",
  capability: "consultation",
  description: "Marks a handoff as completed and records the outcome",
  async execute(input: {
    consultationId: string;
    handoffOutcome: string;
    nextSteps?: string[];
  }) {
    const consultation = await consultationRepository.getById(input.consultationId);
    if (!consultation) {
      throw new Error(`[consultation.completeHandoff] Consultation not found: ${input.consultationId}`);
    }

    const updatedConsultation = await consultationRepository.update(input.consultationId, {
      handoffCompletedAt: new Date().toISOString(),
      handoffOutcome: input.handoffOutcome,
      nextSteps: input.nextSteps || [],
    });

    await capabilityRegistry.invoke("evidence-registry", "evidence.record", {
      workId: consultation.workId,
      capability: "consultation",
      command: "consultation.completeHandoff",
      input: {
        consultationId: input.consultationId,
        handoffOutcome: input.handoffOutcome,
      },
      output: {
        handoffCompleted: true,
      },
    });

    return {
      consultationId: input.consultationId,
      handoffCompleted: true,
      handoffCompletedAt: new Date().toISOString(),
    };
  },
};

export const getHandoffHistory: CapabilityCommand = {
  kind: "command",
  name: "consultation.getHandoffHistory",
  version: "1.0.0",
  capability: "consultation",
  description: "Retrieves the handoff history for a consultation",
  async execute(input: { consultationId: string }) {
    const consultation = await consultationRepository.getById(input.consultationId);
    if (!consultation) {
      throw new Error(`[consultation.getHandoffHistory] Consultation not found: ${input.consultationId}`);
    }

    return {
      consultationId: input.consultationId,
      handoffHistory: consultation.handoffHistory || [],
    };
  },
};

export const handoffCommands = {
  "consultation.initiateHandoff": initiateHandoff,
  "consultation.acceptHandoff": acceptHandoff,
  "consultation.completeHandoff": completeHandoff,
  "consultation.getHandoffHistory": getHandoffHistory,
} as const;