import { describe, it, expect } from 'vitest';
import { provideCommsmeContext } from '../runtime/product-context-provider.js';
import { COMMSME_BUSINESS_CREATION_WORKFLOW } from '../runtime/workflow-definition.js';

describe('COMMSME Business Creation E2E Test', () => {
  it('should provide valid product context', () => {
    const context = provideCommsmeContext();
    expect(context.productId).toBe('commsme');
    expect(context.displayName).toBe('UMKM Business Creation, Production & Growth Ecosystem');
    expect(context.features.businessFormation).toBe(true);
    expect(context.features.creativeStudio).toBe(true);
    expect(context.features.contentProduction).toBe(true);
    expect(context.features.serviceMarketplace).toBe(true);
    expect(context.features.commerceOperations).toBe(true);
    expect(context.features.businessIntelligence).toBe(true);
  });

  it('should have valid workflow definition', () => {
    expect(COMMSME_BUSINESS_CREATION_WORKFLOW.id).toBe('commsme-business-creation-001');
    expect(COMMSME_BUSINESS_CREATION_WORKFLOW.productId).toBe('commsme');
    expect(COMMSME_BUSINESS_CREATION_WORKFLOW.initialStep).toBe('business_idea');
    expect(COMMSME_BUSINESS_CREATION_WORKFLOW.terminalStep).toBe('completed');
    expect(COMMSME_BUSINESS_CREATION_WORKFLOW.steps.length).toBeGreaterThan(0);
  });

  it('should have correct market segments', () => {
    const context = provideCommsmeContext();
    expect(context.supportedMarketSegments).toContain('Creative entrepreneurs');
    expect(context.supportedMarketSegments).toContain('Product makers');
    expect(context.supportedMarketSegments).toContain('Fashion & craft businesses');
    expect(context.supportedMarketSegments).toContain('Food & beverage');
    expect(context.supportedMarketSegments).toContain('Digital creators');
    expect(context.supportedMarketSegments).toContain('Small manufacturers');
    expect(context.supportedMarketSegments).toContain('Professional services');
    expect(context.supportedMarketSegments).toContain('Online merchants');
    expect(context.supportedMarketSegments).toContain('Growing businesses');
  });

  it('should have correct domain coverage', () => {
    const context = provideCommsmeContext();
    expect(context.supportedDomains).toContain('Business Creation');
    expect(context.supportedDomains).toContain('Creative & Design');
    expect(context.supportedDomains).toContain('Content & Media');
    expect(context.supportedDomains).toContain('Service Marketplace');
    expect(context.supportedDomains).toContain('Business Operations');
    expect(context.supportedDomains).toContain('Commerce & Growth');
  });
});