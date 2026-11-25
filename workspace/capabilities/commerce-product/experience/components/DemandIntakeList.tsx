"use client";

import React, { useState, useEffect } from "react";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";

interface Demand {
  demandId: string;
  title: string;
  description: string;
  category: string;
  status: "open" | "matched" | "in_progress" | "completed" | "cancelled";
  createdAt: string;
}

interface DemandIntakeListProps {
  sessionId: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
}

export function DemandIntakeList({ sessionId, tenantId, workspaceId, actorId }: DemandIntakeListProps) {
  const [demands, setDemands] = useState<Demand[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDemands = async () => {
    setLoading(true);
    try {
      const result = await capabilityRegistry.execute("commerce-product", "demand-intake.list", {}, {
        session_id: sessionId,
        tenant_id: tenantId,
        workspace_id: workspaceId,
        actor_id: actorId
      });
      setDemands(result || []);
    } catch (err) {
      console.error("[DemandIntakeList] Failed to load demands:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDemands();
    window.addEventListener('demands:refresh', loadDemands);
    return () => window.removeEventListener('demands:refresh', loadDemands);
  }, [sessionId, tenantId, workspaceId, actorId]);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'open': return 'bg-yellow-100 text-yellow-800';
      case 'matched': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatStatus = (status: string) => {
    const statusMap: Record<string, string> = {
      'open': 'Terbuka',
      'matched': 'Tercocok',
      'in_progress': 'Berlangsung',
      'completed': 'Selesai',
      'cancelled': 'Dibatalkan'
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
        <h2 className="text-2xl font-bold">Permintaan Layanan</h2>
        <span className="text-sm text-gray-600">{demands.length} permintaan aktif</span>
      </div>

      {demands.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500">Belum ada permintaan layanan</p>
        </div>
      ) : (
        <div className="space-y-4">
          {demands.map(demand => (
            <div key={demand.demandId} className="border rounded-lg p-4 bg-white shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{demand.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{demand.description}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Kategori: {demand.category} · Dibuat: {new Date(demand.createdAt).toLocaleDateString('id-ID')}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(demand.status)}`}>
                  {formatStatus(demand.status)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}