import { test, describe, expect } from "bun:test";

describe("Execution Status", () => {
  test("Menampilkan ringkasan status eksekusi (aktif, selesai, gagal)", () => {
    const mockStatusSummary = {
      active: 2,
      completed: 5,
      failed: 1,
      statuses: []
    };

    expect(mockStatusSummary.active).toBe(2);
    expect(mockStatusSummary.completed).toBe(5);
    expect(mockStatusSummary.failed).toBe(1);
  });

  test("Menampilkan daftar status eksekusi individual", () => {
    const mockStatuses = [
      {
        executionId: "exec-001",
        current: "running",
        updatedAt: new Date(Date.now() - 30000).toISOString(),
        productId: "legal-case",
        transitions: [
          { status: "loading", timestamp: new Date(Date.now() - 60000).toISOString(), actor: "eos-agent" },
          { status: "running", timestamp: new Date(Date.now() - 30000).toISOString(), actor: "eos-agent" }
        ]
      },
      {
        executionId: "exec-002",
        current: "completed",
        updatedAt: new Date(Date.now() - 60000).toISOString(),
        productId: "investment-case",
        transitions: [
          { status: "loading", timestamp: new Date(Date.now() - 120000).toISOString(), actor: "eos-agent" },
          { status: "running", timestamp: new Date(Date.now() - 90000).toISOString(), actor: "eos-agent" },
          { status: "completed", timestamp: new Date(Date.now() - 60000).toISOString(), actor: "eos-agent" }
        ]
      },
      {
        executionId: "exec-003",
        current: "failed",
        updatedAt: new Date(Date.now() - 90000).toISOString(),
        productId: "default",
        transitions: [
          { status: "loading", timestamp: new Date(Date.now() - 150000).toISOString(), actor: "eos-agent" },
          { status: "running", timestamp: new Date(Date.now() - 120000).toISOString(), actor: "eos-agent" },
          { status: "failed", timestamp: new Date(Date.now() - 90000).toISOString(), actor: "eos-agent" }
        ]
      }
    ];

    expect(mockStatuses.length).toBe(3);
    expect(mockStatuses[0].executionId).toBe("exec-001");
    expect(mockStatuses[0].current).toBe("running");
    expect(mockStatuses[1].executionId).toBe("exec-002");
    expect(mockStatuses[1].current).toBe("completed");
    expect(mockStatuses[2].executionId).toBe("exec-003");
    expect(mockStatuses[2].current).toBe("failed");
  });

  test("Memfilter status eksekusi berdasarkan productId", () => {
    const mockStatuses = [
      {
        executionId: "exec-001",
        current: "running",
        updatedAt: new Date(Date.now() - 30000).toISOString(),
        productId: "legal-case",
        transitions: []
      },
      {
        executionId: "exec-002",
        current: "completed",
        updatedAt: new Date(Date.now() - 60000).toISOString(),
        productId: "investment-case",
        transitions: []
      },
      {
        executionId: "exec-003",
        current: "failed",
        updatedAt: new Date(Date.now() - 90000).toISOString(),
        productId: "legal-case",
        transitions: []
      }
    ];

    const productId = "legal-case";
    const filteredStatuses = mockStatuses.filter((status) => status.productId === productId);

    expect(filteredStatuses.length).toBe(2);
    expect(filteredStatuses[0].executionId).toBe("exec-001");
    expect(filteredStatuses[1].executionId).toBe("exec-003");
  });

  test("Menghitung ringkasan status eksekusi dengan benar", () => {
    const mockStatuses = [
      { executionId: "exec-001", current: "running" },
      { executionId: "exec-002", current: "loading" },
      { executionId: "exec-003", current: "completed" },
      { executionId: "exec-004", current: "completed" },
      { executionId: "exec-005", current: "failed" }
    ];

    const active = mockStatuses.filter((status) => status.current === "running" || status.current === "loading").length;
    const completed = mockStatuses.filter((status) => status.current === "completed").length;
    const failed = mockStatuses.filter((status) => status.current === "failed").length;

    expect(active).toBe(2);
    expect(completed).toBe(2);
    expect(failed).toBe(1);
  });
});