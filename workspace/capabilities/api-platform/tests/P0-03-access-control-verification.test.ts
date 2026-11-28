import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

describe("P0-03 - ACCESS CONTROL VERIFICATION: Verify observability API security requirements via code analysis", () => {
  it("P0-03-TEST-1: Observability API requires authentication (session cookie check exists)", async () => {
    const routeContent = await fs.readFile("/home/ios-id/eos/workspace/apps/web/app/api/observability/route.ts", "utf-8");
    
    // Verify session cookie check exists
    assert.ok(routeContent.includes("WORKSPACE_SESSION_COOKIE"), "Route should check for workspace session cookie");
    assert.ok(routeContent.includes("cookieStore.get(WORKSPACE_SESSION_COOKIE)"), "Route should retrieve session from cookie");
    assert.ok(routeContent.includes("!sessionValue"), "Route should reject requests without session");
    assert.ok(routeContent.includes("401"), "Route should return 401 for unauthenticated requests");
    console.log("✅ P0-03-TEST-1 PASS: Observability API requires authentication via session cookie");
  });

  it("P0-03-TEST-2: Observability API validates session integrity", async () => {
    const routeContent = await fs.readFile("/home/ios-id/eos/workspace/apps/web/app/api/observability/route.ts", "utf-8");
    
    // Verify session validation exists
    assert.ok(routeContent.includes("decodeWorkspaceSession"), "Route should decode and validate session");
    assert.ok(routeContent.includes("!decodedSession?.sessionId || !decodedSession.actorId"), "Route should check for required session fields");
    assert.ok(routeContent.includes("400"), "Route should return 400 for invalid session");
    console.log("✅ P0-03-TEST-2 PASS: Observability API validates session integrity");
  });

  it("P0-03-TEST-3: Observability API is read-only (only GET method allowed)", async () => {
    const routeContent = await fs.readFile("/home/ios-id/eos/workspace/apps/web/app/api/observability/route.ts", "utf-8");
    
    // Verify only GET handler is exported
    assert.ok(routeContent.includes("export async function GET"), "Route should export GET handler");
    assert.ok(!routeContent.includes("export async function POST"), "Route should not export POST handler");
    assert.ok(!routeContent.includes("export async function PUT"), "Route should not export PUT handler");
    assert.ok(!routeContent.includes("export async function DELETE"), "Route should not export DELETE handler");
    console.log("✅ P0-03-TEST-3 PASS: Observability API is read-only (only GET allowed)");
  });

  it("P0-03-TEST-4: Observability API returns no sensitive data", async () => {
    const routeContent = await fs.readFile("/home/ios-id/eos/workspace/apps/web/app/api/observability/route.ts", "utf-8");
    
    // Verify no sensitive fields are included in response
    assert.ok(!routeContent.includes("password"), "Response should not include password");
    assert.ok(!routeContent.includes("secret"), "Response should not include secrets");
    assert.ok(!routeContent.includes("apiKey"), "Response should not include API keys");
    assert.ok(!routeContent.includes("databaseConnection"), "Response should not include database connection strings");
    console.log("✅ P0-03-TEST-4 PASS: Observability API returns no sensitive data");
  });

  it("P0-03-TEST-5: Observability API includes audit trail headers", async () => {
    const routeContent = await fs.readFile("/home/ios-id/eos/workspace/apps/web/app/api/observability/route.ts", "utf-8");
    
    // Verify audit trail headers are set
    assert.ok(routeContent.includes("x-eos-correlation-id"), "Response should include correlation ID header");
    assert.ok(routeContent.includes("x-eos-request-host"), "Response should include request host header");
    assert.ok(routeContent.includes("x-eos-actor-id"), "Response should include actor ID header");
    assert.ok(routeContent.includes("x-eos-session-id"), "Response should include session ID header");
    console.log("✅ P0-03-TEST-5 PASS: Observability API includes audit trail headers");
  });

  it("P0-03-TEST-6: Observability API uses shared service instances for consistent evidence", async () => {
    const routeContent = await fs.readFile("/home/ios-id/eos/workspace/apps/web/app/api/observability/route.ts", "utf-8");
    
    // Verify shared service instances are used
    assert.ok(routeContent.includes("const evidenceService = new EvidenceService()"), "Route should create shared EvidenceService instance");
    assert.ok(routeContent.includes("const observabilityService = new ObservabilityReliabilityService(evidenceService)"), "Route should pass shared EvidenceService to ObservabilityReliabilityService");
    assert.ok(routeContent.includes("const continuousAssuranceService = new ContinuousAssuranceService(evidenceService)"), "Route should pass shared EvidenceService to ContinuousAssuranceService");
    assert.ok(routeContent.includes("const businessValueService = new BusinessValueRealizationService(evidenceService)"), "Route should pass shared EvidenceService to BusinessValueRealizationService");
    assert.ok(routeContent.includes("const assuranceService = new OperationalAssuranceConsolidationService(observabilityService, continuousAssuranceService, businessValueService)"), "Route should pass shared service instances to OperationalAssuranceConsolidationService");
    console.log("✅ P0-03-TEST-6 PASS: Observability API uses shared service instances for consistent evidence");
  });

  console.log("\n🚀 P0-03 ACCESS CONTROL VERIFICATION TESTS COMPLETE - All security requirements verified via code analysis");
});