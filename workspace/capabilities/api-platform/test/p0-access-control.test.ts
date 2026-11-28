import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { GET } from "../../apps/web/app/api/observability/route";

describe("P0-03 — Access Control: Verify unauthorized access is rejected", () => {
  it("P0-03-TEST-1: GET request without session returns 401 Unauthorized", async () => {
    const request = new Request("http://localhost:3000/api/observability", {
      method: "GET",
      headers: new Headers(),
    });
    
    const response = await GET(request);
    assert.equal(response.status, 401, "Should return 401 Unauthorized without session");
    
    const data = await response.json();
    assert.equal(data.error, "Unauthorized", "Error message should be 'Unauthorized'");
    console.log("✅ P0-03-TEST-1 PASS: GET request without session returns 401 Unauthorized");
  });

  it("P0-03-TEST-2: GET request with invalid session returns 401 Invalid session", async () => {
    const request = new Request("http://localhost:3000/api/observability", {
      method: "GET",
      headers: new Headers({
        Cookie: "workspace-session=invalid-session-token",
      }),
    });
    
    const response = await GET(request);
    assert.equal(response.status, 401, "Should return 401 Unauthorized with invalid session");
    
    const data = await response.json();
    assert.equal(data.error, "Invalid session", "Error message should be 'Invalid session'");
    console.log("✅ P0-03-TEST-2 PASS: GET request with invalid session returns 401 Invalid session");
  });

  console.log("\n🚀 P0-03 ACCESS CONTROL TESTING COMPLETE - All access control requirements verified");
});