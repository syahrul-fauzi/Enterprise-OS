"use client";

import { useState, useEffect } from "react";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";
import { Button, Card, Badge } from "@repo/presentation/ui-system";
import { PlusCircle, RefreshCw } from "lucide-react";

interface Offer {
  id: string;
  title: string;
  description: string;
  type: string;
  price: number;
  lead_time: string;
  status: string;
  work_id?: string;
  created_at: string;
}

interface OfferListProps {
  sessionId: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
  onCreateOffer?: () => void;
}

export function OfferList({ sessionId, tenantId, workspaceId, actorId, onCreateOffer }: OfferListProps) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOffers = async () => {
    setLoading(true);
    try {
      const result = await capabilityRegistry.execute("commerce-product", "offer.list", {}, {
        session_id: sessionId,
        tenant_id: tenantId,
        workspace_id: workspaceId,
        actor_id: actorId
      });
      setOffers(result.offers || []);
    } catch (error) {
      console.error("Failed to load offers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
    window.addEventListener('offers:refresh', loadOffers);
    return () => window.removeEventListener('offers:refresh', loadOffers);
  }, [sessionId, tenantId, workspaceId, actorId]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getOfferTypeColor = (type: string) => {
    switch (type) {
      case 'O1': return 'bg-blue-100 text-blue-800';
      case 'O2': return 'bg-purple-100 text-purple-800';
      case 'O3': return 'bg-orange-100 text-orange-800';
      case 'O4': return 'bg-teal-100 text-teal-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Daftar Penawaran</h3>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={loadOffers} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {onCreateOffer && (
            <Button size="sm" onClick={onCreateOffer}>
              <PlusCircle className="h-4 w-4 mr-2" />
              Buat Penawaran
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      ) : offers.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-gray-500 mb-4">Belum ada penawaran yang tersedia</p>
          {onCreateOffer && (
            <Button onClick={onCreateOffer}>
              <PlusCircle className="h-4 w-4 mr-2" />
              Buat Penawaran Pertama
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid gap-4">
          {offers.map((offer) => (
            <Card key={offer.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge className={getOfferTypeColor(offer.type)}>{offer.type}</Badge>
                    <Badge className={getStatusColor(offer.status)}>{offer.status}</Badge>
                  </div>
                  <h4 className="font-medium">{offer.title}</h4>
                  <p className="text-sm text-gray-600">{offer.description}</p>
                  <div className="flex gap-4 text-sm">
                    <span>Harga: Rp {offer.price.toLocaleString()}</span>
                    <span>Lead Time: {offer.lead_time}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}