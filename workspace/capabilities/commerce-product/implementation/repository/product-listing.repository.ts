// @ts-nocheck
const listings = new Map();

export const ProductListingRepository = {
  async save(listing) {
    listings.set(listing.id, listing);
    return listing;
  },
  
  async byId(id) {
    return listings.get(id);
  },
  
  async list() {
    return Array.from(listings.values());
  },
  
  async listByTenant(tenantId) {
    return Array.from(listings.values()).filter(listing => listing.tenantId === tenantId);
  },
  
  async query(filter) {
    return Array.from(listings.values()).filter(listing => {
      return Object.entries(filter).every(([key, value]) => listing[key] === value);
    });
  }
};