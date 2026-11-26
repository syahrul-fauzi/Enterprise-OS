export interface ServiceFindInput {
  workId?: string;
  requirement?: string;
  budget?: {
    min?: number;
    max?: number;
    currency?: string;
  };
  category?: string;
  location?: string;
  limit?: number;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  category: string;
  provider: {
    id: string;
    name: string;
    rating?: number;
  };
  price?: {
    amount: number;
    currency: string;
    unit?: string;
  };
  availability?: string;
  relevanceScore?: number;
}

export interface ServiceFindOutput {
  services: Service[];
  query: ServiceFindInput;
  totalFound: number;
  matchingCriteria?: string[];
}

export const ServiceFindInputSchema = {
  type: "object",
  properties: {
    workId: { type: "string", optional: true },
    requirement: { type: "string", optional: true },
    budget: {
      type: "object",
      properties: {
        min: { type: "number", optional: true },
        max: { type: "number", optional: true },
        currency: { type: "string", optional: true }
      },
      optional: true
    },
    category: { type: "string", optional: true },
    location: { type: "string", optional: true },
    limit: { type: "number", optional: true }
  },
  required: []
};

export const ServiceFindOutputSchema = {
  type: "object",
  properties: {
    services: { type: "array" },
    query: { type: "object" },
    totalFound: { type: "number" },
    matchingCriteria: { type: "array", optional: true }
  },
  required: ["services", "query", "totalFound"]
};