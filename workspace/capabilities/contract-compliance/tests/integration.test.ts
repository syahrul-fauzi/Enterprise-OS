import { describe, it, expect } from 'vitest';
import { validateContractCompliance } from '../implementation/validators/contract-compliance.validator.js';

describe('Contract Compliance Integration', () => {
  it('harus mengembalikan hasil yang konsisten antara validator dan command', async () => {
    const testContract = {
      parties: ['PT A', 'PT B'],
      consideration: 5000000000,
      term: '2 tahun',
      clauses: ['parties', 'consideration', 'term', 'termination', 'governing-law'],
      governingLaw: 'Indonesia'
    };

    const validationResult = validateContractCompliance(testContract, []);
    
    expect(validationResult.valid).toBe(true);
    expect(validationResult.compliant).toBe(true);
    expect(validationResult.issues.length).toBe(0);
    expect(validationResult.score).toBeGreaterThanOrEqual(0.9);
  });

  it('harus menghasilkan issues yang sesuai untuk kontrak tidak valid', async () => {
    const invalidContract = {
      parties: ['PT A'],
      consideration: 15000000000,
      term: '2 tahun',
      clauses: ['parties', 'consideration'],
      governingLaw: 'Amerika Serikat'
    };

    const validationResult = validateContractCompliance(invalidContract, []);
    
    expect(validationResult.valid).toBe(false);
    expect(validationResult.compliant).toBe(false);
    expect(validationResult.issues).toContainEqual(expect.stringContaining('minimal 2 pihak'));
    expect(validationResult.issues).toContainEqual(expect.stringContaining('melebihi batas maksimum'));
    expect(validationResult.issues).toContainEqual(expect.stringContaining('wajib ada dalam kontrak'));
    expect(validationResult.issues).toContainEqual(expect.stringContaining('tidak termasuk dalam daftar yang diizinkan'));
  });
});