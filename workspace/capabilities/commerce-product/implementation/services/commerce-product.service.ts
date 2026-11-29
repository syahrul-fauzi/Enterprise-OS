// @ts-nocheck
import { capabilityRegistry } from "../../../../packages/core/kernel/src/registry/capability-command-registry.ts";
import { productListingCommands } from "../commands/product-listing.commands.ts";
import { demandIntakeCommands } from "../commands/demand-intake.commands.ts";
import { providerOnboardingCommands } from "../commands/provider-onboarding.commands.ts";
import { offerCatalogCommands } from "../commands/offer-catalog.commands.ts";
import { commercialPipelineCommands } from "../commands/commercial-pipeline.commands.ts";

export function registerCommerceProductCapability() {
  // Register product listing create command
  const createProductListingCommand = productListingCommands["product-listing.create"];
  capabilityRegistry.register({
    capability: "commerce-product",
    name: "product-listing.create",
    execute: createProductListingCommand.execute,
  });
  
  // Register product listing process transaction command
  const processTransactionCommand = productListingCommands["product-listing.process-transaction"];
  capabilityRegistry.register({
    capability: "commerce-product",
    name: "product-listing.process-transaction",
    execute: processTransactionCommand.execute,
  });
  
  // Register demand intake create command
  capabilityRegistry.register({
    capability: "commerce-product",
    name: "demand-intake.create",
    execute: demandIntakeCommands["demand-intake.create"],
  });
  
  // Register demand intake list command
  capabilityRegistry.register({
    capability: "commerce-product",
    name: "demand-intake.list",
    execute: demandIntakeCommands["demand-intake.list"],
  });
  
  // Register provider onboarding create command
  capabilityRegistry.register({
    capability: "commerce-product",
    name: "provider-onboarding.create",
    execute: providerOnboardingCommands["provider-onboarding.create"],
  });
  
  // Register offer catalog create command
  capabilityRegistry.register({
    capability: "commerce-product",
    name: "offer-catalog.create",
    execute: offerCatalogCommands["offer-catalog.create"],
  });
  
  // Register commercial pipeline create command
  capabilityRegistry.register({
    capability: "commerce-product",
    name: "commercial-pipeline.create",
    execute: commercialPipelineCommands["commercial-pipeline.create"],
  });
  
  console.log("[Commerce-Product] COM-001 All commerce commands registered successfully");
}