import { describe, it, expect } from 'vitest';
import { validateContractCompliance, CONTRACT_COMPLIANCE_BOUNDARIES } from '../implementation/validators/contract-compliance.validator.js';

describe('Contract Compliance Validator', () => {
  it('harus mengembalikan valid=true untuk kontrak yang memenuhi semua persyaratan', () => {
    const validContract = {
      parties: ['PT A', 'PT B'],
      consideration: 5000000000, // IDR 5M
      term: '2 tahun',
      clauses: ['parties', 'consideration', 'term', 'termination', 'governing-law'],
      governingLaw: 'Indonesia'
    };

    const result = validateContractCompliance(validContract, []);
    
    expect(result.valid).toBe(true);
    expect(result.compliant).toBe(true);
    expect(result.issues.length).toBe(0);
    expect(result.score).toBeGreaterThanOrEqual(CONTRACT_COMPLIANCE_BOUNDARIES.minimumComplianceScore);
  });

  it('harus mengembalikan issues ketika jumlah pihak kurang dari 2', () => {
    const invalidContract = {
      parties: ['PT A'],
      consideration: 5000000000,
      term: '2 tahun',
      clauses: ['parties', 'consideration', 'term', 'termination', 'governing-law'],
      governingLaw: 'Indonesia'
    };

    const result = validateContractCompliance(invalidContract, []);
    
    expect(result.valid).toBe(false);
    expect(result.issues).toContain('Kontrak harus memiliki minimal 2 pihak');
  });

  it('harus mengembalikan issues ketika nilai kontrak melebihi batas maksimum', () => {
    const invalidContract = {
      parties: ['PT A', 'PT B'],
      consideration: 15000000000, // IDR 15M (melebihi batas 10M)
      term: '2 tahun',
      clauses: ['parties', 'consideration', 'term', 'termination', 'governing-law'],
      governingLaw: 'Indonesia'
    };

    const result = validateContractCompliance(invalidContract, []);
    
    expect(result.valid).toBe(false);
    expect(result.issues).toContainEqual(expect.stringContaining('Nilai kontrak melebihi batas maksimum'));
  });

  it('harus mengembalikan issues ketika klausa wajib tidak ada', () => {
    const invalidContract = {
      parties: ['PT A', 'PT B'],
      consideration: 5000000000,
      term: '2 tahun',
      clauses: ['parties', 'consideration'], // Hanya 2 klausa
      governingLaw: 'Indonesia'
    };

    const result = validateContractCompliance(invalidContract, []);
    
    expect(result.valid).toBe(false);
    expect(result.issues.some(issue => issue.includes('wajib ada dalam kontrak'))).toBe(true);
  });

  it('harus mengembalikan issues ketika yurisdiksi tidak diizinkan', () => {
    const invalidContract = {
      parties: ['PT A', 'PT B'],
      consideration: 5000000000,
      term: '2 tahun',
      clauses: ['parties', 'consideration', 'term', 'termination', 'governing-law'],
      governingLaw: 'Amerika Serikat' // Tidak termasuk dalam daftar yang diizinkan
    };

    const result = validateContractCompliance(invalidContract, []);
    
    expect(result.valid).toBe(false);
    expect(result.issues).toContain('Yurisdiksi Amerika Serikat tidak termasuk dalam daftar yang diizinkan');
  });

  it('harus menangani properti undefined dengan aman', () => {
    const emptyContract = {}; // Semua properti undefined

    const result = validateContractCompliance(emptyContract, []);
    
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThan(0);
    expect(result.score).toBeGreaterThanOrEqual(0);
  });
});