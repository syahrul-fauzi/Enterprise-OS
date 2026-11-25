"use client";

import React, { useState, useEffect } from "react";
import { PipelineActionButton } from "./PipelineActionButton";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";

interface Pipeline {
  pipelineId: string;
  demandTitle: string;
  status: "lead" | "matched" | "proposed" | "quoted" | "accepted" | "rejected";
  score: number;
  createdAt: string;
}

interface PipelineListProps {
  sessionId: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
}

export function PipelineList({ sessionId, tenantId, workspaceId, actorId }: PipelineListProps) {
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPipelines = async () => {
    setLoading(true);
    try {
      const result = await capabilityRegistry.execute("commerce-product", "pipeline.list", {}, {
        session_id: sessionId,
        tenant_id: tenantId,
        workspace_id: workspaceId,
        actor_id: actorId
      });
      setPipelines(result || []);
    } catch (err) {
      console.error("[PipelineList] Failed to load pipelines:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPipelines();
    window.addEventListener('pipelines:refresh', loadPipelines);
    return () => window.removeEventListener('pipelines:refresh', loadPipelines);
  }, [sessionId, tenantId, workspaceId, actorId]);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'lead': return 'bg-yellow-100 text-yellow-800';
      case 'matched': return 'bg-blue-100 text-blue-800';
      case 'proposed': return 'bg-green-100 text-green-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatStatus = (status: string) => {
    const statusMap: Record<string, string> = {
      'lead': 'Lead',
      'matched': 'Cocok',
      'proposed': 'Diusulkan',
      'quoted': 'Dikutip',
      'accepted': 'Diterima',
      'rejected': 'Ditolak'
    };
    return statusMap[status] || status;
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Pipeline Komersial</h2>
        <span className="text-sm text-gray-600">{pipelines.length} pipeline aktif</span>
      </div>

      {pipelines.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500">Belum ada pipeline aktif</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pipelines.map(pipeline => (
            <div key={pipeline.pipelineId} className="border rounded-lg p-4 bg-white shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{pipeline.demandTitle}</h3>
                  <p className="text-sm text-gray-500">
                    Dibuat: {new Date(pipeline.createdAt).toLocaleDateString('id-ID')}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(pipeline.status)}`}>
                  {formatStatus(pipeline.status)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <div className="text-sm">
                  <span className="text-gray-600">Skor: </span>
                  <span className="font-medium">{pipeline.score.toFixed(2)}</span>
                </div>
                <PipelineActionButton
                  pipelineId={pipeline.pipelineId}
                  currentStatus={pipeline.status}
                  sessionId={sessionId}
                  tenantId={tenantId}
                  workspaceId={workspaceId}
                  actorId={actorId}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}