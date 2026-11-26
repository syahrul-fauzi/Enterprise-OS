import { useState, useEffect } from "react";

interface CapabilityDescriptor {
  capabilityId: string;
  commandName: string;
  label: string;
  icon?: string;
}

interface UseAvailableCapabilitiesOptions {
  productId?: string;
}

interface UseAvailableCapabilitiesResult {
  availableCapabilities: CapabilityDescriptor[];
  isCapabilitiesLoading: boolean;
}

export function useAvailableCapabilities(options: UseAvailableCapabilitiesOptions = {}): UseAvailableCapabilitiesResult {
  const { productId } = options;
  const [availableCapabilities, setAvailableCapabilities] = useState<CapabilityDescriptor[]>([]);
  const [isCapabilitiesLoading, setIsCapabilitiesLoading] = useState(false);

  const fetchCapabilities = async () => {
    setIsCapabilitiesLoading(true);
    try {
      const response = await fetch("/api/capabilities/list");
      if (!response.ok) {
        throw new Error(`Failed to fetch capabilities: ${response.statusText}`);
      }
      const data = await response.json();
      
      // Filter capabilities by productId if provided
      let filteredCapabilities = data.capabilities || [];
      if (productId) {
        filteredCapabilities = filteredCapabilities.filter((cap: CapabilityDescriptor) => 
          cap.capabilityId.includes(productId) || cap.capabilityId === "universal"
        );
      }
      
      setAvailableCapabilities(filteredCapabilities);
    } catch (error) {
      console.error("[useAvailableCapabilities] Failed to fetch capabilities:", error);
      // Fallback to static capabilities if API fails
      setAvailableCapabilities([
        {
          capabilityId: "universal",
          commandName: "create-work",
          label: "Buat Pekerjaan Baru",
          icon: "plus"
        },
        {
          capabilityId: "universal",
          commandName: "refresh-status",
          label: "Perbarui Status",
          icon: "refresh"
        },
        {
          capabilityId: "legal-case",
          commandName: "verify-document",
          label: "Verifikasi Dokumen",
          icon: "check-circle"
        },
        {
          capabilityId: "investment-case",
          commandName: "run-due-diligence",
          label: "Jalankan Due Diligence",
          icon: "search"
        }
      ]);
    } finally {
      setIsCapabilitiesLoading(false);
    }
  };

  useEffect(() => {
    fetchCapabilities();
  }, [productId]);

  return { availableCapabilities, isCapabilitiesLoading };
}