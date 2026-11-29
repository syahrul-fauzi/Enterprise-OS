export const CONTRACT_COMPLIANCE_BOUNDARIES = {
  maxContractValueIDR: 10000000000, // IDR 10M
  requiredClauses: ['parties', 'consideration', 'term', 'termination', 'governing-law'],
  allowedJurisdictions: ['Indonesia', 'Singapore'],
  minimumComplianceScore: 0.9
};

export function validateContractCompliance(contract: any, requirements: any[]): { valid: boolean; compliant: boolean; issues: string[]; score: number } {
  const issues: string[] = [];
  let score = 1.0;

  // Guard clause untuk semua properti contract yang bisa undefined
  const safeParties = contract?.parties || [];
  const safeConsideration = contract?.consideration || 0;
  const safeTerm = contract?.term || '';
  const safeClauses = contract?.clauses || [];
  const safeJurisdiction = contract?.governingLaw || 'Indonesia';

  // Validasi jumlah pihak minimal 2
  if (safeParties.length < 2) {
    issues.push('Kontrak harus memiliki minimal 2 pihak');
    score -= 0.2;
  }

  // Validasi nilai kontrak maksimum
  if (safeConsideration > CONTRACT_COMPLIANCE_BOUNDARIES.maxContractValueIDR) {
    issues.push(`Nilai kontrak melebihi batas maksimum 10000000000 IDR`);
    score -= 0.15;
  }

  // Validasi klausa wajib ada
  CONTRACT_COMPLIANCE_BOUNDARIES.requiredClauses.forEach(clause => {
    if (!safeClauses.includes(clause)) {
      issues.push(`Klausa ${clause} wajib ada dalam kontrak`);
      score -= 0.1;
    }
  });

  // Validasi yurisdiksi yang diizinkan
  if (!CONTRACT_COMPLIANCE_BOUNDARIES.allowedJurisdictions.includes(safeJurisdiction)) {
    issues.push(`Yurisdiksi ${safeJurisdiction} tidak termasuk dalam daftar yang diizinkan`);
    score -= 0.15;
  }

  // Pastikan score tidak negatif
  score = Math.max(0, score);

  return {
    valid: issues.length === 0,
    compliant: score >= CONTRACT_COMPLIANCE_BOUNDARIES.minimumComplianceScore,
    issues,
    score
  };
}