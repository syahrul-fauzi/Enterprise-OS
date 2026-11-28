import { observabilityService } from "../implementation/service.ts";

console.log("Logs length:", observabilityService.getLogs().length);
console.log("Logs:", observabilityService.getLogs());
console.log("Metrics length:", observabilityService.getMetrics().length);
console.log("Metrics:", observabilityService.getMetrics());
console.log("Traces length:", observabilityService.getTraces().length);
console.log("Traces:", observabilityService.getTraces());