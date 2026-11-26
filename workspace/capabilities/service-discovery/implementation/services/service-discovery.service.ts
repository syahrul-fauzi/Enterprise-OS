import { ServiceDiscoveryRepository } from "../repository/service-discovery.postgres.repository.ts";
import type { ServiceFindInput, ServiceFindOutput } from "../contracts/service-discovery.contracts.ts";

export class ServiceDiscoveryService {
  private repository: ServiceDiscoveryRepository;

  constructor() {
    this.repository = new ServiceDiscoveryRepository();
  }

  async findServices(input: ServiceFindInput): Promise<ServiceFindOutput> {
    const services = await this.repository.findServices(input);
    
    return {
      services,
      query: input,
      totalFound: services.length,
      matchingCriteria: [
        input.category ? `category:${input.category}` : null,
        input.budget?.max ? `budget:<=${input.budget.max}` : null,
        input.requirement ? `requirement:${input.requirement}` : null
      ].filter(Boolean) as string[]
    };
  }
}

export const serviceDiscoveryService = new ServiceDiscoveryService();