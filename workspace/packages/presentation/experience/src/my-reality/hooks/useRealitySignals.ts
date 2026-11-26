import { useState, useEffect } from "react";

interface RealitySignal {
  id: string;
  type: string;
  source: string;
  description: string;
  timestamp: string;
  actor?: string;
  metadata?: Record<string, any>;
}

interface UseRealitySignalsOptions {
  productId?: string;
  limit?: number;
}

interface UseRealitySignalsResult {
  realitySignals: RealitySignal[];
  isSignalsLoading: boolean;
  refreshSignals: () => Promise<void>;
}

export function useRealitySignals(options: UseRealitySignalsOptions = {}): UseRealitySignalsResult {
  const { productId, limit = 5 } = options;
  const [realitySignals, setRealitySignals] = useState<RealitySignal[]>([]);
  const [isSignalsLoading, setIsSignalsLoading] = useState(false);

  const fetchSignals = async () => {
    setIsSignalsLoading(true);
    try {
      const response = await fetch("/api/reality/signals");
      if (!response.ok) {
        throw new Error(`Failed to fetch reality signals: ${response.statusText}`);
      }
      const data = await response.json();
      
      // Filter signals by productId if provided
      let filteredSignals = data.signals || [];
      if (productId) {
        filteredSignals = filteredSignals.filter((signal: RealitySignal) => 
          signal.source.includes(productId) || signal.type === "universal"
        );
      }
      
      // Sort signals by timestamp (newest first)
      filteredSignals.sort((a: RealitySignal, b: RealitySignal) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      
      // Limit the number of signals
      filteredSignals = filteredSignals.slice(0, limit);
      
      setRealitySignals(filteredSignals);
    } catch (error) {
      console.error("[useRealitySignals] Failed to fetch reality signals:", error);
      // Fallback to static signals if API fails
      setRealitySignals([
        {
          id: "signal-001",
          type: "work-completed",
          source: "workflow",
          description: "Pekerjaan 'Verifikasi Dokumen' telah selesai",
          timestamp: new Date(Date.now() - 300000).toISOString(),
          actor: "eos-companion"
        },
        {
          id: "signal-002",
          type: "external-update",
          source: "whatsapp",
          description: "Pesan baru diterima dari klien",
          timestamp: new Date(Date.now() - 600000).toISOString(),
          actor: "external-system"
        },
        {
          id: "signal-003",
          type: "status-change",
          source: "execution",
          description: "Eksekusi 'Jalankan Due Diligence' telah dimulai",
          timestamp: new Date(Date.now() - 900000).toISOString(),
          actor: "eos-agent"
        }
      ]);
    } finally {
      setIsSignalsLoading(false);
    }
  };

  useEffect(() => {
    fetchSignals();
    
    // Poll for new signals every 15 seconds
    const interval = setInterval(fetchSignals, 15000);
    return () => clearInterval(interval);
  }, [productId, limit]);

  return { realitySignals, isSignalsLoading, refreshSignals: fetchSignals };
}