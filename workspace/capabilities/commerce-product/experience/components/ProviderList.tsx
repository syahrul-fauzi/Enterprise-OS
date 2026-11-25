"use client";

import React, { useState, useEffect } from "react";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";

interface Provider {
  providerId: string;
  name: string;
  capability: string[];
  verificationStatus: "unverified" | "pending" | "verified";
  rating: number;
  createdAt: string;
}

interface ProviderListProps {
  sessionId: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
}

export function ProviderList({ sessionId, tenantId, workspaceId, actorId }: ProviderListProps) {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProviders = async () => {
    setLoading(true);
    try {
      const result = await capabilityRegistry.execute("commerce-product", "provider.list", {}, {
        session_id: sessionId,
        tenant_id: tenantId,
        workspace_id: workspaceId,
        actor_id: actorId
      });
      setProviders(result || []);
    } catch (err) {
      console.error("[ProviderList] Failed to load providers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProviders();
    window.addEventListener('providers:refresh', loadProviders);
    return () => window.removeEventListener('providers:refresh', loadProviders);
  }, [sessionId, tenantId, workspaceId, actorId]);

  const getVerificationBadgeClass = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'unverified': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatVerificationStatus = (status: string) => {
    const statusMap: Record<string, string> = {
      'verified': 'Terverifikasi',
      'pending': 'Menunggu Verifikasi',
      'unverified': 'Belum Terverifikasi'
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
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Daftar Provider</h2>
        <span className="text-sm text-gray-600">{providers.length} provider terdaftar</span>
      </div>

      {providers.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500">Belum ada provider terdaftar</p>
        </div>
      ) : (
        <div className="space-y-4">
          {providers.map(provider => (
            <div key={provider.providerId} className="border rounded-lg p-4 bg-white shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{provider.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Kapabilitas: {provider.capability.join(', ')}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Rating: {provider.rating.toFixed(1)} · Bergabung: {new Date(provider.createdAt).toLocaleDateString('id-ID')}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getVerificationBadgeClass(provider.verificationStatus)}`}>
                  {formatVerificationStatus(provider.verificationStatus)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}