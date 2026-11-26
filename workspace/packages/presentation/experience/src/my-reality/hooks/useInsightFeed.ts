import { useState, useEffect } from "react";
import type { CompanionInsight } from "../contracts/my-reality.contracts";

interface UseInsightFeedOptions {
  productId?: string;
  limit?: number;
}

interface UseInsightFeedResult {
  insightFeed: CompanionInsight[];
  isInsightLoading: boolean;
  refreshInsights: () => Promise<void>;
}

async function fetchKnowledgeGraphInsights(productId?: string): Promise<CompanionInsight[]> {
  try {
    const response = await fetch("/api/capabilities/knowledge-graph/get-graph-by-work-id", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workId: productId || "business-intelligence" })
    });
    
    if (!response.ok) {
      throw new Error(`Knowledge graph API failed: ${response.statusText}`);
    }
    
    const graphSnapshot = await response.json();
    return graphSnapshot.nodes
      .filter((node: any) => node.type === "insight" || node.type === "observation")
      .map((node: any) => ({
        id: node.id,
        type: node.severity || "info",
        severity: node.severity || "low",
        title: node.title || node.label,
        description: node.description || "",
        actionLabel: node.actionLabel,
        workId: node.workId || productId
      }));
  } catch (graphError) {
    console.warn("[useInsightFeed] Knowledge graph not available, falling back to API:", graphError);
    return [];
  }
}

export function useInsightFeed(options: UseInsightFeedOptions = {}): UseInsightFeedResult {
  const { productId, limit = 5 } = options;
  const [insightFeed, setInsightFeed] = useState<CompanionInsight[]>([]);
  const [isInsightLoading, setIsInsightLoading] = useState(false);

  const fetchInsights = async () => {
    setIsInsightLoading(true);
    try {
      // First try to get insights from knowledge graph (new primary source)
      const graphInsights = await fetchKnowledgeGraphInsights(productId);
      
      if (graphInsights.length > 0) {
        console.log("[useInsightFeed] Using knowledge graph insights:", graphInsights.length);
        setInsightFeed(graphInsights.slice(0, limit));
        return;
      }
      
      // Fallback to existing insight API
      const response = await fetch("/api/insight/recent");
      if (!response.ok) {
        throw new Error(`Failed to fetch insights: ${response.statusText}`);
      }
      const data = await response.json();
      
      // Filter insights by productId if provided
      let filteredInsights = data.insights || [];
      if (productId) {
        filteredInsights = filteredInsights.filter((insight: CompanionInsight) => 
          insight.workId?.includes(productId)
        );
      }
      
      // Sort insights by severity (critical first)
      const severityOrder = { critical: 0, high: 1, medium: 2, low: 3, info: 4, warning: 5, success: 6 };
      const sortedInsights = filteredInsights
        .sort((a: CompanionInsight, b: CompanionInsight) => {
          return severityOrder[a.severity] - severityOrder[b.severity];
        })
        .slice(0, limit);
      
      setInsightFeed(sortedInsights);
    } catch (error) {
      console.error("[useInsightFeed] All insight sources failed, using static fallback:", error);
      // Final fallback to static insights
      setInsightFeed([
        {
          id: "insight-1",
          type: "warning",
          severity: "medium",
          title: "Pekerjaan LH-CASE-001 membutuhkan verifikasi dokumen",
          description: "Dokumen identitas pendiri PT Startup Indonesia perlu diverifikasi sebelum proses pembentukan perusahaan dapat dilanjutkan.",
          actionLabel: "Verifikasi Sekarang",
          workId: "legal-case"
        },
        {
          id: "insight-2",
          type: "info",
          severity: "low",
          title: "Ada 3 pekerjaan yang menunggu persetujuan Anda",
          description: "Tinjau dan setujui pekerjaan yang sedang dalam tahap review untuk menjaga alur kerja tetap lancar.",
          workId: "general"
        },
        {
          id: "insight-3",
          type: "warning",
          severity: "high",
          title: "Risiko keterlambatan pada pekerjaan ILC-INV-001",
          description: "Pekerjaan investasi startup melebihi estimasi waktu yang diharapkan. Pertimbangkan untuk menambahkan resource atau menyesuaikan timeline.",
          actionLabel: "Lihat Detail",
          workId: "investment-case"
        }
      ]);
    } finally {
      setIsInsightLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
    const interval = setInterval(fetchInsights, 30000); // Poll setiap 30 detik untuk update wawasan
    return () => clearInterval(interval);
  }, [productId, limit]);

  return { insightFeed, isInsightLoading, refreshInsights: fetchInsights };
}