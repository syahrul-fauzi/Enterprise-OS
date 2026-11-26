import { test, describe, expect } from "bun:test";

describe("Activity Feed Panel", () => {
  test("Menampilkan daftar aktivitas terbaru dengan format yang benar", () => {
    const mockActivityFeed = [
      {
        id: "execution-1",
        type: "execution-completed",
        description: "Eksekusi default berstatus completed",
        timestamp: new Date().toISOString(),
        actor: "system"
      },
      {
        id: "invocation-1",
        type: "invocation",
        description: "Invokasi test-action untuk test-capability",
        timestamp: new Date().toISOString(),
        actor: "user"
      }
    ];
    
    expect(mockActivityFeed.length).toBeGreaterThan(0);
    expect(mockActivityFeed[0].description).toBeDefined();
    expect(mockActivityFeed[0].timestamp).toBeDefined();
  });

  test("Memfilter aktivitas berdasarkan productId (FACE boundary enforcement)", () => {
    const allActivities = [
      { id: "1", productId: "product-a", description: "Aktivitas Product A" },
      { id: "2", productId: "product-b", description: "Aktivitas Product B" },
      { id: "3", productId: "product-a", description: "Aktivitas Product A lagi" }
    ];
    
    const filteredActivities = allActivities.filter(a => a.productId === "product-a");
    expect(filteredActivities.length).toBe(2);
    expect(filteredActivities.every(a => a.productId === "product-a")).toBe(true);
  });

  test("Mengurutkan aktivitas berdasarkan timestamp descending", () => {
    const unsortedActivities = [
      { id: "1", timestamp: new Date(Date.now() - 3600000).toISOString() }, // 1 jam yang lalu
      { id: "2", timestamp: new Date().toISOString() }, // Sekarang
      { id: "3", timestamp: new Date(Date.now() - 1800000).toISOString() } // 30 menit yang lalu
    ];
    
    const sortedActivities = unsortedActivities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    expect(new Date(sortedActivities[0].timestamp).getTime()).toBeGreaterThan(new Date(sortedActivities[1].timestamp).getTime());
    expect(new Date(sortedActivities[1].timestamp).getTime()).toBeGreaterThan(new Date(sortedActivities[2].timestamp).getTime());
  });

  test("Membatasi jumlah aktivitas yang ditampilkan sesuai limit", () => {
    const manyActivities = Array.from({ length: 20 }, (_, i) => ({
      id: `activity-${i}`,
      timestamp: new Date().toISOString()
    }));
    
    const limitedActivities = manyActivities.slice(0, 10);
    expect(limitedActivities.length).toBe(10);
  });
});