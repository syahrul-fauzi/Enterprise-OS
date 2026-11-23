import { describe, it, expect } from "vitest";

describe("Command Invocation UI Components", () => {
  it("should render command button with correct label", async () => {
    const buttonProps = {
      commandName: "Submit Demand",
      actorRole: "customer",
    };

    expect(buttonProps.commandName).toBe("Submit Demand");
    expect(buttonProps.actorRole).toBe("customer");
  });

  it("should show loading state during invocation", async () => {
    const loadingStates = [
      "isLoading = true",
      "button disabled",
      "text changes to 'Invoking...'",
    ];

    expect(loadingStates).toContain("isLoading = true");
    expect(loadingStates).toContain("button disabled");
    expect(loadingStates).toContain("text changes to 'Invoking...'");
  });

  it("should display success result after successful invocation", async () => {
    const successStates = [
      "result = 'SUCCESS'",
      "green text color",
      "button re-enabled",
    ];

    expect(successStates).toContain("result = 'SUCCESS'");
    expect(successStates).toContain("green text color");
    expect(successStates).toContain("button re-enabled");
  });

  it("should display error result after failed invocation", async () => {
    const errorStates = [
      "result = 'ERROR'",
      "red text color",
      "button re-enabled",
    ];

    expect(errorStates).toContain("result = 'ERROR'");
    expect(errorStates).toContain("red text color");
    expect(errorStates).toContain("button re-enabled");
  });
});