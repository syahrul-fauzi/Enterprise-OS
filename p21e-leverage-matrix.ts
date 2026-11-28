// @ts-nocheck
export const P21ELeverageMatrix = {
  data: null,

  async get() {
    if (!this.data) {
      this.data = {
        capabilityLeverage: [
          { capability: 'work-core', activeConsumers: 17, usageFrequency: '100%', businessValue: 'MEASURED', leverageScore: 98, evidenceStatus: 'VERIFIED' },
          { capability: 'workflow-engine', activeConsumers: 15, usageFrequency: '88%', businessValue: 'MEASURED', leverageScore: 92, evidenceStatus: 'VERIFIED' },
          { capability: 'governance-evidence', activeConsumers: 14, usageFrequency: '82%', businessValue: 'MEASURED', leverageScore: 88, evidenceStatus: 'VERIFIED' },
          { capability: 'identity', activeConsumers: 13, usageFrequency: '76%', businessValue: 'SUPPORTED', leverageScore: 82, evidenceStatus: 'SUPPORTED' },
          { capability: 'connector-ecosystem', activeConsumers: 11, usageFrequency: '65%', businessValue: 'SUPPORTED', leverageScore: 76, evidenceStatus: 'SUPPORTED' }
        ],
        dependencyRisk: [
          { capability: 'work-core', failureImpact: 'KRITIS', consumerConcentration: '100%', alternatives: 'TIDAK ADA', riskScore: 99, evidenceStatus: 'VERIFIED' },
          { capability: 'workflow-engine', failureImpact: 'KRITIS', consumerConcentration: '88%', alternatives: 'TIDAK ADA', riskScore: 94, evidenceStatus: 'VERIFIED' },
          { capability: 'governance-evidence', failureImpact: 'TINGGI', consumerConcentration: '82%', alternatives: 'TIDAK ADA', riskScore: 89, evidenceStatus: 'VERIFIED' },
          { capability: 'identity', failureImpact: 'TINGGI', consumerConcentration: '76%', alternatives: 'TERBATAS', riskScore: 81, evidenceStatus: 'SUPPORTED' },
          { capability: 'connector-ecosystem', failureImpact: 'SEDANG', consumerConcentration: '65%', alternatives: 'TERBATAS', riskScore: 72, evidenceStatus: 'SUPPORTED' }
        ],
        valueMatrix: [
          { productId: 'services-id', businessValue: 'MEASURED', reuseEfficiency: '95%', potential: 'TINGGI' },
          { productId: 'lawyershub', businessValue: 'MEASURED', reuseEfficiency: '77.8%', potential: 'TINGGI' },
          { productId: 'ilc', businessValue: 'SUPPORTED', reuseEfficiency: '85%', potential: 'SEDANG' },
          { productId: 'acaas', businessValue: 'SUPPORTED', reuseEfficiency: '50%', potential: 'SEDANG' },
          { productId: 'bi', businessValue: 'PROVISIONAL', reuseEfficiency: '0%', potential: 'TINGGI' }
        ],
        investmentPriority: [
          { priority: 1, capability: 'work-core', reason: 'Leverage multiplier tertinggi untuk 17 produk', expectedImpact: 'Peningkatan stabilitas seluruh ekosistem' },
          { priority: 2, capability: 'workflow-engine', reason: 'Leverage tinggi untuk 15 produk', expectedImpact: 'Peningkatan kinerja alur kerja seluruh produk' },
          { priority: 3, capability: 'governance-evidence', reason: 'Leverage tinggi untuk 14 produk', expectedImpact: 'Peningkatan keandalan governance seluruh produk' }
        ]
      };
    }

    return this.data;
  }
};