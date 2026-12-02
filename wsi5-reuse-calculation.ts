interface Primitive {
  category: string;
  required: number;
  reusable: number;
  description: string;
}

const primitives: Primitive[] = [
  {
    category: "Core Authority",
    required: 1,
    reusable: 1,
    description: "capability-command-registry.ts (Core kernel)"
  },
  {
    category: "Execution Status",
    required: 1,
    reusable: 1,
    description: "ExecutionStatusRepository"
  },
  {
    category: "Authorization",
    required: 1,
    reusable: 1,
    description: "AuthorizationBoundaryService"
  },
  {
    category: "Capability Definitions",
    required: 44,
    reusable: 30,
    description: "capability.yaml files"
  },
  {
    category: "Capability Implementations",
    required: 44,
    reusable: 43,
    description: "implementation directories"
  },
  {
    category: "Capability Tests",
    required: 44,
    reusable: 33,
    description: "tests directories"
  },
  {
    category: "Product Definitions",
    required: 17,
    reusable: 17,
    description: "eos.yaml files"
  },
  {
    category: "Product Bindings",
    required: 17,
    reusable: 17,
    description: "product.binding.yaml files"
  },
  {
    category: "Product Runtime",
    required: 17,
    reusable: 17,
    description: "runtime directories"
  },
  {
    category: "Product Tests",
    required: 17,
    reusable: 17,
    description: "tests directories"
  },
  {
    category: "Product Evidence",
    required: 17,
    reusable: 16,
    description: "evidence directories"
  },
  {
    category: "Command Implementations",
    required: 114,
    reusable: 113,
    description: "command files (114 total, 1 work.list missing)"
  },
  {
    category: "FACE Routes",
    required: 64,
    reusable: 63,
    description: "API routes (63+ existing, 1 GET /api/work missing)"
  },
  {
    category: "FACE Presentation",
    required: 163,
    reusable: 163,
    description: "presentation import paths"
  },
  {
    category: "Boundary Enforcement",
    required: 1,
    reusable: 1,
    description: "ARCH-16 verification"
  }
];

const totalRequired = primitives.reduce((sum, p) => sum + p.required, 0);
const totalReusable = primitives.reduce((sum, p) => sum + p.reusable, 0);
const reusePercentage = (totalReusable / totalRequired) * 100;

console.log("=== WSI-5.6 PLATFORM COMPLETION REUSE CALCULATION ===");
console.log("");
console.log(`Total primitives required: ${totalRequired}`);
console.log(`Total primitives reusable: ${totalReusable}`);
console.log(`Reuse percentage: ${reusePercentage.toFixed(2)}%`);
console.log("");
console.log("=== PRIMITIVE BREAKDOWN ===");
for (const p of primitives) {
  const pct = (p.reusable / p.required) * 100;
  console.log(`- ${p.category}: ${p.reusable}/${p.required} (${pct.toFixed(0)}%) — ${p.description}`);
}
console.log("");
console.log("=== GAP ANALYSIS ===");
const gaps = primitives.filter(p => p.reusable < p.required);
for (const g of gaps) {
  const missing = g.required - g.reusable;
  console.log(`- ${g.category}: ${missing} missing primitive(s)`);
}