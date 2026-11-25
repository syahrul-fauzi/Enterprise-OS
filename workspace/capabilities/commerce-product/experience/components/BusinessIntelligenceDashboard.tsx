"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@repo/presentation/ui-system";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";

interface PipelineMetrics {
  totalPipelines: number;
  leadCount: number;
  matchedCount: number;
  proposedCount: number;
  conversionRateToMatched: number;
  conversionRateToProposed: number;
  totalPipelineValue: number;
  avgDealSize: number;
  avgMatchScore: number;
}

interface ActivityMetrics {
  last24hPipelines: number;
  last24hProposals: number;
}

interface BIDashboardData {
  dashboardGeneratedAt: string;
  pipelineMetrics: PipelineMetrics;
  activityMetrics: ActivityMetrics;
}

interface BusinessIntelligenceDashboardProps {
  sessionId: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
}

export function BusinessIntelligenceDashboard({ sessionId, tenantId, workspaceId, actorId }: BusinessIntelligenceDashboardProps) {
  const [biData, setBiData] = useState<BIDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadBIData = async () => {
    setLoading(true);
    try {
      const result = await capabilityRegistry.execute("commerce-product", "bi.dashboard", {}, {
        session_id: sessionId,
        tenant_id: tenantId,
        workspace_id: workspaceId,
        actor_id: actorId
      });
      setBiData(result);
    } catch (err) {
      console.error("[BusinessIntelligenceDashboard] Failed to load BI data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBIData();
    window.addEventListener('pipelines:refresh', loadBIData);
    return () => window.removeEventListener('pipelines:refresh', loadBIData);
  }, [sessionId, tenantId, workspaceId, actorId]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-24 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!biData) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Tidak ada data bisnis yang tersedia</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Business Intelligence</h2>
          <p className="text-muted-foreground mt-1">Metrik aktivitas dan hasil bisnis sistem</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Pipeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{biData.pipelineMetrics.totalPipelines}</div>
            <p className="text-xs text-muted-foreground mt-1">Alur komersial aktif</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tingkat Konversi ke Matched</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{biData.pipelineMetrics.conversionRateToMatched}%</div>
            <p className="text-xs text-muted-foreground mt-1">Lead → Provider cocok</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tingkat Konversi ke Proposal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{biData.pipelineMetrics.conversionRateToProposed}%</div>
            <p className="text-xs text-muted-foreground mt-1">Matched → Proposal</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Nilai Pipeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(biData.pipelineMetrics.totalPipelineValue)}</div>
            <p className="text-xs text-muted-foreground mt-1">Nilai semua proposal aktif</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Rata-rata Ukuran Deal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{formatCurrency(biData.pipelineMetrics.avgDealSize)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Skor Kecocokan Rata-rata</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{biData.pipelineMetrics.avgMatchScore.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Aktivitas 24 Jam Terakhir</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{biData.activityMetrics.last24hPipelines} pipeline, {biData.activityMetrics.last24hProposals} proposal</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Lead</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{biData.pipelineMetrics.leadCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Matched</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{biData.pipelineMetrics.matchedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Proposed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{biData.pipelineMetrics.proposedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Generated At</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-medium">{new Date(biData.dashboardGeneratedAt).toLocaleString('id-ID')}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}