// @ts-nocheck
export const AttributionLedger = {
  records: [],

  async record(entry: any) {
    const record = {
      ...entry,
      invokedAt: new Date().toISOString(),
      recordId: `record-${Date.now()}`
    };
    this.records.push(record);
    return record;
  }
};