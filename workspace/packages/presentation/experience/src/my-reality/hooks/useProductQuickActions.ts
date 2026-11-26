import { useMemo } from "react";

interface QuickAction {
  id: string;
  label: string;
  icon?: string;
  onClick: () => void;
}

interface UseProductQuickActionsOptions {
  productId?: string;
  availableCapabilities?: Array<{
    capabilityId: string;
    commandName: string;
    label: string;
    icon?: string;
  }>;
}

async function invokeCapability<Output = unknown>(
  capability: string,
  commandName: string,
  input: unknown,
): Promise<Output> {
  try {
    const response = await fetch(`/api/capabilities/${capability}/${commandName}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `Failed to invoke ${capability}.${commandName}`);
    }

    const result = await response.json();
    return result as Output;
  } catch (error) {
    console.error(`[QuickAction] Error invoking ${capability}.${commandName}:`, error);
    throw error;
  }
}

export function useProductQuickActions({
  productId,
  availableCapabilities = [],
}: UseProductQuickActionsOptions = {}): QuickAction[] {
  return useMemo(() => {
    if (!productId || availableCapabilities.length === 0) {
      return [];
    }

    return availableCapabilities.map((cap) => ({
      id: `${cap.capabilityId}.${cap.commandName}`,
      label: cap.label,
      icon: cap.icon,
      onClick: async () => {
        await invokeCapability(cap.capabilityId, cap.commandName, { productId });
      },
    }));
  }, [productId, availableCapabilities]);
}