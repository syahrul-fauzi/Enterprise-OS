import { describe, it, expect } from 'vitest';
import { COMMSME_CREATIVE_CONTENT_WORKFLOW } from '../runtime/creative-content-workflow.js';
import { COMMSME_SERVICE_MARKETPLACE_WORKFLOW } from '../runtime/service-marketplace-workflow.js';
import { invokeSmaceContent, invokeReDesignPhotography } from '../runtime/capability-invokers.js';

describe('COMMSME Creative & Content Production E2E Test', () => {
  it('should have valid creative content workflow definition', () => {
    expect(COMMSME_CREATIVE_CONTENT_WORKFLOW.id).toBe('commsme-creative-content-001');
    expect(COMMSME_CREATIVE_CONTENT_WORKFLOW.productId).toBe('commsme');
    expect(COMMSME_CREATIVE_CONTENT_WORKFLOW.initialStep).toBe('creative_brief_submitted');
    expect(COMMSME_CREATIVE_CONTENT_WORKFLOW.terminalStep).toBe('completed');
    expect(COMMSME_CREATIVE_CONTENT_WORKFLOW.steps.length).toBeGreaterThanOrEqual(6);
  });

  it('should have correct creative content domain coverage', () => {
    expect(COMMSME_CREATIVE_CONTENT_WORKFLOW.semanticBoundary.domain).toBe('umkm-creative-content-production');
    expect(COMMSME_CREATIVE_CONTENT_WORKFLOW.semanticBoundary.primaryIntent).toContain('konten kreatif');
    expect(COMMSME_CREATIVE_CONTENT_WORKFLOW.authorityBoundary.requiredCapabilities).toContain('smace.content.generate');
  });

  it('should have correct creative content steps', () => {
    const stepIds = COMMSME_CREATIVE_CONTENT_WORKFLOW.steps.map(s => s.id);
    expect(stepIds).toContain('creative_brief_submitted');
    expect(stepIds).toContain('design_generated');
    expect(stepIds).toContain('photography_produced');
    expect(stepIds).toContain('brand_compliance_validated');
    expect(stepIds).toContain('completed');
  });
});

describe('COMMSME Service Marketplace E2E Test', () => {
  it('should have valid service marketplace workflow definition', () => {
    expect(COMMSME_SERVICE_MARKETPLACE_WORKFLOW.id).toBe('commsme-service-marketplace-001');
    expect(COMMSME_SERVICE_MARKETPLACE_WORKFLOW.productId).toBe('commsme');
    expect(COMMSME_SERVICE_MARKETPLACE_WORKFLOW.initialStep).toBe('service_requirement_submitted');
    expect(COMMSME_SERVICE_MARKETPLACE_WORKFLOW.terminalStep).toBe('completed');
    expect(COMMSME_SERVICE_MARKETPLACE_WORKFLOW.steps.length).toBeGreaterThanOrEqual(7);
  });

  it('should have correct service marketplace domain coverage', () => {
    expect(COMMSME_SERVICE_MARKETPLACE_WORKFLOW.semanticBoundary.domain).toBe('umkm-service-marketplace');
    expect(COMMSME_SERVICE_MARKETPLACE_WORKFLOW.semanticBoundary.primaryIntent).toContain('Discovery, quotation, provider matching');
    expect(COMMSME_SERVICE_MARKETPLACE_WORKFLOW.authorityBoundary.requiredCapabilities).toContain('service-discovery.find');
  });

  it('should have correct service marketplace steps', () => {
    const stepIds = COMMSME_SERVICE_MARKETPLACE_WORKFLOW.steps.map(s => s.id);
    expect(stepIds).toContain('service_requirement_submitted');
    expect(stepIds).toContain('provider_matched');
    expect(stepIds).toContain('quotation_created');
    expect(stepIds).toContain('service_booked');
    expect(stepIds).toContain('completed');
  });
});