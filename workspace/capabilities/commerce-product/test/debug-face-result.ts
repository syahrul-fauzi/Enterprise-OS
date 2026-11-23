// @ts-nocheck
import { demandIntakeCommands } from "../implementation/commands/demand-intake.commands.ts";

async function debugFaceResult() {
  const context = {
    tenant_id: "tenant-debug-001",
    workspace_id: "workspace-debug-001",
    actor_id: "actor-debug-001"
  };
  const input = {
    title: "Debug FACE Result",
    description: "Debug test",
    category: "spare-part-recovery",
    price: 1000000,
    sku: "DEBUG-001",
    stockQuantity: 1,
    workId: `work-debug-${Date.now()}`
  };
  const result = await demandIntakeCommands["demand-intake.create"](input, context);
  console.log("=== FULL RESULT STRUCTURE ===");
  console.log(JSON.stringify(result, null, 2));
}

debugFaceResult().catch(console.error);