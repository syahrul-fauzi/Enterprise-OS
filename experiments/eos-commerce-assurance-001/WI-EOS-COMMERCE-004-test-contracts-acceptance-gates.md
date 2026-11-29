# WI-EOS-COMMERCE-004: Test Contracts & Acceptance Gates

## Test Contracts
Each commerce lifecycle stage has formal test contracts that must pass:

### Contract 1: Demand Intake
```typescript
interface DemandIntakeContract {
  input: {
    title: string;
    description: string;
    category: string;
    priority: 'low' | 'medium' | 'high';
  };
  output: {
    demandId: string;
    status: 'intake';
    created: timestamp;
    evidenceId: string;
  };
  invariants: [
    demandId must be unique,
    status must start at 'intake',
    evidence record must exist,
    tenant isolation must be enforced
  ];
}
```

### Contract 2: Provider Onboarding
```typescript
interface ProviderOnboardingContract {
  input: {
    name: string;
    businessId: string;
    contact: string;
    category: string[];
  };
  output: {
    providerId: string;
    status: 'pending' | 'active';
    onboarded: timestamp;
    evidenceId: string;
  };
  invariants: [
    providerId must be unique,
    businessId must be valid,
    evidence record must exist,
    tenant isolation must be enforced
  ];
}
```

### Contract 3: Offer Creation
```typescript
interface OfferCreationContract {
  input: {
    providerId: string;
    title: string;
    description: string;
    price: number;
    currency: string;
    availability: DateRange;
  };
  output: {
    offerId: string;
    status: 'draft' | 'active' | 'archived';
    created: timestamp;
    evidenceId: string;
  };
  invariants: [
    offerId must be unique,
    providerId must exist,
    price must be positive,
    currency must be valid,
    evidence record must exist,
    tenant isolation must be enforced
  ];
}
```

### Contract 4: Commercial Pipeline
```typescript
interface CommercialPipelineContract {
  input: {
    demandId: string;
    offerId: string;
    terms: object;
  };
  output: {
    pipelineId: string;
    status: 'negotiation' | 'agreed' | 'fulfilled' | 'cancelled';
    stage: number;
    evidenceId: string;
  };
  invariants: [
    pipelineId must be unique,
    demandId and offerId must exist,
    status must transition correctly,
    evidence record must exist,
    tenant isolation must be enforced
  ];
}
```

### Contract 5: Product Listing
```typescript
interface ProductListingContract {
  input: {
    pipelineId: string;
    quantity: number;
    unitPrice: number;
    totalValue: number;
  };
  output: {
    listingId: string;
    status: 'listed' | 'sold' | 'delisted';
    listedAt: timestamp;
    evidenceId: string;
  };
  invariants: [
    listingId must be unique,
    pipelineId must exist,
    totalValue must equal quantity * unitPrice,
    evidence record must exist,
    tenant isolation must be enforced
  ];
}
```

### Contract 6: Fulfillment
```typescript
interface FulfillmentContract {
  input: {
    listingId: string;
    fulfillmentDetails: object;
  };
  output: {
    fulfillmentId: string;
    status: 'pending' | 'completed';
    fulfilledAt: timestamp;
    evidenceId: string;
  };
  invariants: [
    fulfillmentId must be unique,
    listingId must exist,
    evidence record must exist,
    tenant isolation must be enforced
  ];
}
```

### Contract 7: Payment Evidence
```typescript
interface PaymentEvidenceContract {
  input: {
    pipelineId: string;
    amount: number;
    paymentMethod: string;
    transactionReference: string;
  };
  output: {
    paymentId: string;
    status: 'pending' | 'confirmed' | 'failed';
    confirmedAt: timestamp;
    evidenceId: string;
  };
  invariants: [
    paymentId must be unique,
    pipelineId must exist,
    amount must match pipeline total,
    evidence record must exist,
    tenant isolation must be enforced
  ];
}
```

## Acceptance Gates
| Gate | Criteria | Pass/Fail |
|------|----------|-----------|
| GATE-1 | All 7 test contracts execute without errors | PASS / FAIL |
| GATE-2 | Complete transaction lifecycle executes end-to-end | PASS / FAIL |
| GATE-3 | Every state transition produces evidence record | PASS / FAIL |
| GATE-4 | Tenant isolation enforced at every stage | PASS / FAIL |
| GATE-5 | All existing unit tests continue to pass | PASS / FAIL |
| GATE-6 | All existing integration tests continue to pass | PASS / FAIL |
| GATE-7 | All existing E2E tests continue to pass | PASS / FAIL |
| GATE-8 | FACE verification passes for all commerce surfaces | PASS / FAIL |
| GATE-9 | Security scan passes for all commerce endpoints | PASS / FAIL |
| GATE-10 | Evidence chain is complete and auditable | PASS / FAIL |

## Execution Order
1. Run all existing commerce tests
2. Execute end-to-end transaction flow through all stages
3. Verify evidence chain completeness
4. Run FACE verification
5. Run security scan
6. Document results