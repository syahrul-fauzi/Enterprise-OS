import * as constitution from "./workspace/packages/core/constitution/dist/index.js";

console.log("Available exports:", Object.keys(constitution));
console.log("inspectConstitutionDependencyDiscovery type:", typeof constitution.inspectConstitutionDependencyDiscovery);
console.log("discoverConstitutionDependencyModules type:", typeof constitution.discoverConstitutionDependencyModules);