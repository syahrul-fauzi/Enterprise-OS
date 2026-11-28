// @ts-nocheck
export const capabilityRegistry = {
  capabilities: new Map(),

  register(domain: string, key: string, handler: Function) {
    this.capabilities.set(`${domain}.${key}`, handler);
  },

  async invoke(domain: string, key: string, input: any) {
    const handler = this.capabilities.get(`${domain}.${key}`);
    if (!handler) {
      throw new Error(`Capability ${domain}.${key} not found`);
    }
    return await handler(input);
  }
};