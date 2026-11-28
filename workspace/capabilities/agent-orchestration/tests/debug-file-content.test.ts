import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Debug Repository File Content", () => {
  it("should read repository file directly", () => {
    const filePath = path.join(__dirname, "../implementation/repository/orchestration-plan.repository.ts");
    const fileContent = fs.readFileSync(filePath, "utf-8");
    
    console.log("File length:", fileContent.length);
    console.log("Contains c3-a-sequential-integration:", fileContent.includes("c3-a-sequential-integration"));
    
    const planCount = (fileContent.match(/id: "/g) || []).length;
    console.log("Number of plan IDs in file:", planCount);
    
    expect(planCount).toBeGreaterThanOrEqual(11);
  });
});