// Pendaftaran command akan dilakukan secara eksplisit oleh pemanggil (sesuai pola service-directory)

export * from "../contracts/index.js";
export { registerApiPlatformCapability } from "../commands/index.js";

export class ApiPlatformService {
  getDescriptor() {
    return {
      endpoints: [
        { path: "/api/platform/query", method: "POST" },
        { path: "/api/platform/invoke", method: "POST" },
        { path: "/api/platform/status", method: "GET" },
      ],
    };
  }
}

export const apiPlatformService = new ApiPlatformService();