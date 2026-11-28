// @ts-nocheck
import { P21DEvidenceMatrix } from './p21d-evidence-matrix';
import { P21ELeverageMatrix } from './p21e-leverage-matrix';

export const PortfolioRepositoryInMemory = {
  intelligence: null,

  async getIntelligence(filter?: { capability?: string, product?: string, risk?: string }) {
    if (!this.intelligence) {
      const evidenceMatrix = await P21DEvidenceMatrix.get();
      const leverageMatrix = await P21ELeverageMatrix.get();

      this.intelligence = {
        productInventory: evidenceMatrix.productInventory,
        capabilityLeverage: leverageMatrix.capabilityLeverage,
        dependencyRisk: leverageMatrix.dependencyRisk,
        valueMatrix: leverageMatrix.valueMatrix,
        investmentPriority: leverageMatrix.investmentPriority
      };
    }

    let filteredData = this.intelligence;

    if (filter) {
      if (filter.capability) {
        filteredData.capabilityLeverage = filteredData.capabilityLeverage.filter((item: any) => item.capability === filter.capability);
        filteredData.dependencyRisk = filteredData.dependencyRisk.filter((item: any) => item.capability === filter.capability);
      }
      if (filter.product) {
        filteredData.productInventory = filteredData.productInventory.filter((item: any) => item.productId === filter.product);
        filteredData.valueMatrix = filteredData.valueMatrix.filter((item: any) => item.productId === filter.product);
      }
      if (filter.risk) {
        filteredData.dependencyRisk = filteredData.dependencyRisk.filter((item: any) => item.riskLevel === filter.risk);
      }
    }

    return filteredData;
  },

  async save(intelligence: any) {
    this.intelligence = intelligence;
    return this.intelligence;
  }
};