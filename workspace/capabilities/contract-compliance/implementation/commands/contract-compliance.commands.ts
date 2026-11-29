import { z } from "zod";
import type { CapabilityCommand } from "../../../../packages/core/kernel/src/index.js";
import { validateContractCompliance } from "../validators/contract-compliance.validator.js";

const VerifyContractComplianceSchema = z.object({
  contractId: z.string().min(1),
  contract: z.object({
    parties: z.array(z.string()).optional(),
    consideration: z.number().optional(),
    term: string().optional(),
    clauses: z.array(z.string()).optional(),
    governingLaw: z.string().optional()
  }),
  requirements: z.array(z.any()).optional()
});

type VerifyContractComplianceInput = z.infer<typeof VerifyContractComplianceSchema>;
type VerifyContractComplianceCommand = CapabilityCommand<VerifyContractComplianceInput, Promise<{ success: boolean; result: any; evidenceId: string }>>;

export const verifyContractCompliance: VerifyContractComplianceCommand = {
  kind: "command",
  name: "verify",
  capability: "contract-compliance",
  version: "1.0.0",
  async execute(input, context) {
    const parsed = VerifyContractComplianceSchema.parse(input);
    const { contractId, contract, requirements } = parsed;
    const { sessionId, tenantId, workspaceId, actorId } = context;

    const validationResult = validateContractCompliance(contract, requirements || []);

    const { recordEvidence } = await import("../../evidence-registry/implementation/commands/evidence-registry.commands.js");
    const evidenceResult = await recordEvidence.execute({
      entityRef: contractId,
      entityType: "contract",
      action: "compliance.verify",
      actorId,
      details: {
        validationResult,
        contractSnapshot: contract,
        requirements
      },
      timestamp: new Date().toISOString(),
      sessionId,
      tenantId,
      workspaceId
    });

    return {
      success: true,
      result: validationResult,
      evidenceId: evidenceResult.id
    };
  }
};

export const contractComplianceCommands = {
  "verify": verifyContractCompliance
};