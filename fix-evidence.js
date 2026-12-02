const fs = require('fs');
const file = "workspace/capabilities/commerce-product/implementation/commands/commerce-agent-ops.commands.ts";
let content = fs.readFileSync(file, "utf8");

const oldCode = `  const actions = generateResolutionActions(proposal);
  const finalProposal: AgentProposal = {
    ...proposal,
    status: "proposed",
    proposedAt: getNow().toISOString(),
    proposedActions: actions,
    riskAssessment: calculateRiskAssessment(proposal, actions),
    confidenceScore: Math.max(proposal.confidenceScore, 0.9)
  };`;

const newCode = `  const actions = generateResolutionActions(proposal);
  const resolutionEvidence = [...proposal.supportingEvidence, {
    evidenceType: "resolution_proposed",
    evidenceId: "ev-" + randomUUID(),
    description: "Resolution proposed with " + actions.length + " recommended actions",
    timestamp: getNow().toISOString(),
    metadata: { actionCount: actions.length, actionTypes: actions.map(a => a.actionType) }
  }];
  const finalProposal: AgentProposal = {
    ...proposal,
    status: "proposed",
    proposedAt: getNow().toISOString(),
    proposedActions: actions,
    supportingEvidence: resolutionEvidence,
    riskAssessment: calculateRiskAssessment(proposal, actions),
    confidenceScore: Math.max(proposal.confidenceScore, 0.9)
  };`;

if (content.includes(oldCode)) {
  content = content.replace(oldCode, newCode);
  fs.writeFileSync(file, content, "utf8");
  console.log("SUCCESS: Added resolution_proposed evidence");
} else {
  console.log("ERROR: Could not find old code block");
  console.log("Looking for:");
  console.log(oldCode.substring(0, 100) + "...");
}
