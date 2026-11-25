"use client";

import { useState, useEffect } from "react";
import { Button, Card, CardHeader, CardTitle, CardContent, Tabs, TabsContent, TabsList, TabsTrigger } from "@repo/presentation/ui-system";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";
import { DemandIntakeList } from "./DemandIntakeList.js";
import { DemandIntakeCreateForm } from "./DemandIntakeCreateForm.js";
import { ProviderList } from "./ProviderList.js";
import { ProviderCreateForm } from "./ProviderCreateForm.js";
import { OfferList } from "./OfferList.js";
import { OfferCreateForm } from "./OfferCreateForm.js";
import { PipelineList } from "./PipelineList.js";
import { PipelineCreateForm } from "./PipelineCreateForm.js";
import { BusinessIntelligenceDashboard } from "./BusinessIntelligenceDashboard.js";

interface CommerceDashboardProps {
  sessionId: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
}

interface Stats {
  demandCount: number;
  providerCount: number;
  offerCount: number;
  pipelineCount: number;
}

export function CommerceDashboard({ sessionId, tenantId, workspaceId, actorId }: CommerceDashboardProps) {
  const [showDemandForm, setShowDemandForm] = useState(false);
  const [showProviderForm, setShowProviderForm] = useState(false);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [showPipelineForm, setShowPipelineForm] = useState(false);
  const [stats, setStats] = useState<Stats>({
    demandCount: 0,
    providerCount: 0,
    offerCount: 0,
    pipelineCount: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);

  const loadStats = async () => {
    setLoadingStats(true);
    const executionContext = {
      session_id: sessionId,
      tenant_id: tenantId,
      workspace_id: workspaceId,
      actor_id: actorId
    };

    try {
      const [demands, providers, offers, pipelines] = await Promise.all([
        capabilityRegistry.execute("commerce-product", "demand-intake.list", {}, executionContext),
        capabilityRegistry.execute("commerce-product", "provider.list", {}, executionContext),
        capabilityRegistry.execute("commerce-product", "offer.list", {}, executionContext),
        capabilityRegistry.execute("commerce-product", "pipeline.list", {}, executionContext)
      ]);

      setStats({
        demandCount: Array.isArray(demands) ? demands.length : 0,
        providerCount: Array.isArray(providers) ? providers.length : 0,
        offerCount: Array.isArray(offers) ? offers.length : 0,
        pipelineCount: Array.isArray(pipelines) ? pipelines.length : 0
      });
    } catch (err) {
      console.error("[CommerceDashboard] Failed to load stats:", err);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    loadStats();
    
    const handleRefresh = () => {
      loadStats();
    };

    window.addEventListener('demands:refresh', handleRefresh);
    window.addEventListener('providers:refresh', handleRefresh);
    window.addEventListener('offers:refresh', handleRefresh);
    window.addEventListener('pipelines:refresh', handleRefresh);
    
    return () => {
      window.removeEventListener('demands:refresh', handleRefresh);
      window.removeEventListener('providers:refresh', handleRefresh);
      window.removeEventListener('offers:refresh', handleRefresh);
      window.removeEventListener('pipelines:refresh', handleRefresh);
    };
  }, [sessionId, tenantId, workspaceId, actorId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Commerce Dashboard</h1>
          <p className="text-muted-foreground mt-1">Kelola demand, provider, penawaran, dan pipeline dalam satu tempat</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Demand Intake</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loadingStats ? "..." : stats.demandCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Permintaan pelanggan</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Provider</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loadingStats ? "..." : stats.providerCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Mitra terdaftar</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Penawaran</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loadingStats ? "..." : stats.offerCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">O1-O4 service catalog</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pipeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loadingStats ? "..." : stats.pipelineCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Alur komersial aktif</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="demand" className="space-y-4">
        <TabsList>
          <TabsTrigger value="demand">Demand</TabsTrigger>
          <TabsTrigger value="provider">Provider</TabsTrigger>
          <TabsTrigger value="offer">Penawaran</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="bi">Business Intelligence</TabsTrigger>
        </TabsList>

        <TabsContent value="demand" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setShowDemandForm(true)}>Buat Demand Baru</Button>
          </div>
          <DemandIntakeList
            sessionId={sessionId}
            tenantId={tenantId}
            workspaceId={workspaceId}
            actorId={actorId}
          />
        </TabsContent>

        <TabsContent value="provider" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setShowProviderForm(true)}>Tambah Provider Baru</Button>
          </div>
          <ProviderList
            sessionId={sessionId}
            tenantId={tenantId}
            workspaceId={workspaceId}
            actorId={actorId}
          />
        </TabsContent>

        <TabsContent value="offer" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setShowOfferForm(true)}>Buat Penawaran Baru</Button>
          </div>
          <OfferList
            sessionId={sessionId}
            tenantId={tenantId}
            workspaceId={workspaceId}
            actorId={actorId}
          />
        </TabsContent>

        <TabsContent value="pipeline" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setShowPipelineForm(true)}>Buat Pipeline Baru</Button>
          </div>
          <PipelineList
            sessionId={sessionId}
            tenantId={tenantId}
            workspaceId={workspaceId}
            actorId={actorId}
          />
        </TabsContent>

        <TabsContent value="bi" className="space-y-4">
          <BusinessIntelligenceDashboard
            sessionId={sessionId}
            tenantId={tenantId}
            workspaceId={workspaceId}
            actorId={actorId}
          />
        </TabsContent>
      </Tabs>

      <DemandIntakeCreateForm
        sessionId={sessionId}
        tenantId={tenantId}
        workspaceId={workspaceId}
        actorId={actorId}
        isOpen={showDemandForm}
        onClose={() => setShowDemandForm(false)}
      />

      <ProviderCreateForm
        sessionId={sessionId}
        tenantId={tenantId}
        workspaceId={workspaceId}
        actorId={actorId}
        open={showProviderForm}
        onClose={() => setShowProviderForm(false)}
      />

      <OfferCreateForm
        sessionId={sessionId}
        tenantId={tenantId}
        workspaceId={workspaceId}
        actorId={actorId}
        open={showOfferForm}
        onClose={() => setShowOfferForm(false)}
      />

      <PipelineCreateForm
        sessionId={sessionId}
        tenantId={tenantId}
        workspaceId={workspaceId}
        actorId={actorId}
        open={showPipelineForm}
        onClose={() => setShowPipelineForm(false)}
      />
    </div>
  );
}