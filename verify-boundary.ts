import { verifyArch16 } from "./workspace/packages/composition/src/arch16-boundary/verify.ts";

const report = verifyArch16({
  runtimeModulePaths: [
    "@repo/core-kernel",
    "@repo/core-runtime",
    "@capabilities/work-core",
    "@capabilities/identity",
    "@product/agentic-work",
  ],
  compilerModulePaths: [
    "@repo/composition/normalizer",
    "@repo/composition/plan",
    "@repo/composition/graph",
  ],
  normalizerExportPatterns: [/^normalize/, /NormalizedWorkspace/],
  plannerExportPatterns: [/^buildCompositionPlan/, /CompositionPlan/],
  graphBuilderExportPatterns: [/^buildGraph/, /WorkspaceGraph/],
}, { strict: true, collectGraph: true });

console.log("=== ARCH-16 BOUNDARY VERIFICATION ===");
console.log("Passed:", report.passed);
console.log("Violations:", report.violations.length);
for (const v of report.violations) {
  console.log(`- [${v.severity}] ${v.kind}: ${v.message}`);
}
console.log("Runtime stages found:", report.runtimeStagesFound);