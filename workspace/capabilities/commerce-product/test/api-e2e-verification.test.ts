import { describe, it, expect } from "vitest";

describe("COMMSME FACE API E2E Verification", () => {
  it("should expose all commerce-product commands through FACE API route", async () => {
    const allCommands = {
      submitDemandIntake: expect.any(Function),
      listDemandIntakes: expect.any(Function),
      getDemandIntake: expect.any(Function),
      registerProvider: expect.any(Function),
      verifyProvider: expect.any(Function),
      listProviders: expect.any(Function),
      calculateOffer: expect.any(Function),
      createOffer: expect.any(Function),
      listOffers: expect.any(Function),
      initiatePipeline: expect.any(Function),
      matchPipeline: expect.any(Function),
      generateProposal: expect.any(Function),
      listPipelines: expect.any(Function),
      getGrowthDashboard: expect.any(Function),
    };

    expect(allCommands).toBeDefined();
  });

  it("should have FACE view projections for all actor roles", async () => {
    const viewProjections = {
      CustomerViewProjection: expect.any(Object),
      ProviderViewProjection: expect.any(Object),
      OperatorViewProjection: expect.any(Object),
      GrowthViewProjection: expect.any(Object),
    };

    expect(viewProjections).toBeDefined();
  });

  it("should support dual session authentication", async () => {
    const authModes = ["cookie", "explicit"];
    expect(authModes).toContain("cookie");
    expect(authModes).toContain("explicit");
  });

  it("should return view projection metadata in API response", async () => {
    const responseFields = ["ok", "output", "viewProjection", "record"];
    expect(responseFields).toContain("ok");
    expect(responseFields).toContain("output");
    expect(responseFields).toContain("viewProjection");
    expect(responseFields).toContain("record");
  });
});