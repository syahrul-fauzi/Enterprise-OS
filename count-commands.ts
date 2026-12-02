import { capabilityCommands } from "./workspace/packages/core/kernel/src/registry/capability-command-registry.ts";
import fs from "fs";
import path from "path";

const commandFiles: string[] = [];

function findCommandFiles(dir: string) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === "node_modules") continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findCommandFiles(fullPath);
    } else if (entry.isFile() && entry.name.includes("command") && entry.name.endsWith(".ts")) {
      commandFiles.push(fullPath);
    }
  }
}

findCommandFiles("/home/ios-id/eos/workspace/capabilities");
findCommandFiles("/home/ios-id/eos/workspace/products");

console.log("Total command files found:", commandFiles.length);

let totalCommands = 0;
for (const file of commandFiles) {
  const content = fs.readFileSync(file, "utf-8");
  const matches = content.match(/createCommand|export const.*Command/g) || [];
  totalCommands += matches.length;
  console.log(`${path.basename(file)}: ${matches.length} commands`);
}

console.log("\n=== TOTAL COMMANDS: " + totalCommands + " ===");