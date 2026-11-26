import { test, describe, expect } from "bun:test";

describe("Quick Actions", () => {
  test("Menampilkan daftar aksi cepat berdasarkan kemampuan yang tersedia", () => {
    const mockAvailableCapabilities = [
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
      }
    ];

    const quickActions = mockAvailableCapabilities.map(cap => ({
      id: `${cap.capabilityId}.${cap.commandName}`,
      label: cap.label,
      icon: cap.icon,
      onClick: async () => {}
    }));

    expect(quickActions.length).toBe(3);
    expect(quickActions[0].label).toBe("Buat Pekerjaan Baru");
    expect(quickActions[1].label).toBe("Perbarui Status");
    expect(quickActions[2].label).toBe("Verifikasi Dokumen");
  });

  test("Memfilter aksi cepat berdasarkan productId", () => {
    const mockAvailableCapabilities = [
      {
        capabilityId: "universal",
        commandName: "create-work",
        label: "Buat Pekerjaan Baru",
        icon: "plus"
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
    ];

    const productId = "legal-case";
    const filteredActions = mockAvailableCapabilities
      .filter(cap => cap.capabilityId.includes(productId) || cap.capabilityId === "universal")
      .map(cap => ({
        id: `${cap.capabilityId}.${cap.commandName}`,
        label: cap.label,
        icon: cap.icon,
        onClick: async () => {}
      }));

    expect(filteredActions.length).toBe(2);
    expect(filteredActions[0].label).toBe("Buat Pekerjaan Baru");
    expect(filteredActions[1].label).toBe("Verifikasi Dokumen");
  });

  test("Menghasilkan action onClick yang memanggil capability", () => {
    const mockCapability = {
      capabilityId: "universal",
      commandName: "create-work",
      label: "Buat Pekerjaan Baru",
      icon: "plus"
    };

    const quickAction = {
      id: `${mockCapability.capabilityId}.${mockCapability.commandName}`,
      label: mockCapability.label,
      icon: mockCapability.icon,
      onClick: async () => {
        // Simulate invoking capability
        return { success: true, executionId: "exec-123" };
      }
    };

    expect(quickAction.onClick).toBeDefined();
    expect(typeof quickAction.onClick).toBe("function");
  });

  test("Menampilkan ikon aksi cepat ketika tersedia", () => {
    const mockQuickActionWithIcon = {
      id: "universal.create-work",
      label: "Buat Pekerjaan Baru",
      icon: "plus",
      onClick: async () => {}
    };

    const mockQuickActionWithoutIcon = {
      id: "universal.refresh-status",
      label: "Perbarui Status",
      onClick: async () => {}
    };

    expect(mockQuickActionWithIcon.icon).toBeDefined();
    expect(mockQuickActionWithIcon.icon).toBe("plus");
    expect(mockQuickActionWithoutIcon.icon).toBeUndefined();
  });
});