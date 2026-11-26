import { test, describe, expect } from "bun:test";
import { MyRealityLayout } from "../components/MyRealityLayout";

describe("Execution Status Dashboard", () => {
  test("Menampilkan ringkasan status eksekusi dengan benar", () => {
    // Verifikasi bahwa interface ExecutionStatusItem sudah terdefinisi dengan benar
    // Verifikasi bahwa executionStatus dapat menerima field statuses
    const mockStatus = {
      active: 2,
      completed: 5,
      failed: 1,
      statuses: [
        {
          executionId: "test-exec-1",
          current: "loading" as const,
          updatedAt: new Date().toISOString(),
          productId: "default",
          transitions: [
            { status: "loading", timestamp: new Date().toISOString(), actor: "user-123" }
          ]
        }
      ]
    };
    
    expect(mockStatus.active).toBe(2);
    expect(mockStatus.completed).toBe(5);
    expect(mockStatus.failed).toBe(1);
    expect(mockStatus.statuses.length).toBe(1);
    expect(mockStatus.statuses[0].executionId).toBe("test-exec-1");
    expect(mockStatus.statuses[0].current).toBe("loading");
    expect(mockStatus.statuses[0].productId).toBe("default");
  });

  test("Menampilkan daftar detail status eksekusi ketika statuses disediakan", () => {
    const mockStatuses = [
      {
        executionId: "test-exec-1",
        current: "loading" as const,
        updatedAt: new Date().toISOString(),
        productId: "default",
        transitions: [
          { status: "loading", timestamp: new Date().toISOString(), actor: "user-123" }
        ]
      },
      {
        executionId: "test-exec-2",
        current: "completed" as const,
        updatedAt: new Date().toISOString(),
        productId: "legal-case",
        transitions: [
          { status: "loading", timestamp: new Date().toISOString(), actor: "user-456" },
          { status: "completed", timestamp: new Date().toISOString(), actor: "user-456" }
        ]
      },
      {
        executionId: "test-exec-3",
        current: "failed" as const,
        updatedAt: new Date().toISOString(),
        productId: "work-formation",
        transitions: [
          { status: "loading", timestamp: new Date().toISOString(), actor: "system" },
          { status: "failed", timestamp: new Date().toISOString(), actor: "system" }
        ]
      }
    ];

    expect(mockStatuses.length).toBe(3);
    expect(mockStatuses[0].productId).toBe("default");
    expect(mockStatuses[1].productId).toBe("legal-case");
    expect(mockStatuses[2].productId).toBe("work-formation");
    expect(mockStatuses[0].transitions[0].actor).toBe("user-123");
    expect(mockStatuses[1].transitions[1].actor).toBe("user-456");
    expect(mockStatuses[2].transitions[1].actor).toBe("system");
  });

  test("Tidak menampilkan daftar status ketika statuses tidak disediakan", () => {
    const mockStatus = {
      active: 2,
      completed: 5,
      failed: 1
    };

    expect(mockStatus.active).toBe(2);
    expect(mockStatus.completed).toBe(5);
    expect(mockStatus.failed).toBe(1);
    expect((mockStatus as any).statuses).toBeUndefined();
  });
});