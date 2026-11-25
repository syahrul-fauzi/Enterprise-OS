"use client";

import React, { useState } from "react";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";

type PipelineStatus = "lead" | "matched" | "proposed" | "quoted" | "accepted" | "rejected";

interface PipelineActionButtonProps {
  pipelineId: string;
  currentStatus: PipelineStatus;
  sessionId: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
  onSuccess?: () => void;
}

export function PipelineActionButton({
  pipelineId,
  currentStatus,
  sessionId,
  tenantId,
  workspaceId,
  actorId,
  onSuccess
}: PipelineActionButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleMatch = async () => {
    setLoading(true);
    try {
      await capabilityRegistry.execute("commerce-product", "pipeline.match", {
        pipelineId
      }, {
        session_id: sessionId,
        tenant_id: tenantId,
        workspace_id: workspaceId,
        actor_id: actorId
      });
      
      window.dispatchEvent(new CustomEvent('pipelines:refresh'));
      onSuccess?.();
    } catch (err) {
      console.error("[PipelineActionButton] Failed to match providers:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateProposal = async () => {
    setLoading(true);
    try {
      await capabilityRegistry.execute("commerce-product", "pipeline.generateProposal", {
        pipelineId
      }, {
        session_id: sessionId,
        tenant_id: tenantId,
        workspace_id: workspaceId,
        actor_id: actorId
      });
      
      window.dispatchEvent(new CustomEvent('pipelines:refresh'));
      onSuccess?.();
    } catch (err) {
      console.error("[PipelineActionButton] Failed to generate proposal:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    setLoading(true);
    try {
      await capabilityRegistry.execute("commerce-product", "pipeline.accept", {
        pipelineId
      }, {
        session_id: sessionId,
        tenant_id: tenantId,
        workspace_id: workspaceId,
        actor_id: actorId
      });
      
      window.dispatchEvent(new CustomEvent('pipelines:refresh'));
      onSuccess?.();
    } catch (err) {
      console.error("[PipelineActionButton] Failed to accept proposal:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      await capabilityRegistry.execute("commerce-product", "pipeline.reject", {
        pipelineId,
        reason: "Rejected by customer"
      }, {
        session_id: sessionId,
        tenant_id: tenantId,
        workspace_id: workspaceId,
        actor_id: actorId
      });
      
      window.dispatchEvent(new CustomEvent('pipelines:refresh'));
      onSuccess?.();
    } catch (err) {
      console.error("[PipelineActionButton] Failed to reject proposal:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex gap-2">
        <div className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md animate-pulse">
          Memproses...
        </div>
      </div>
    );
  }

  switch (currentStatus) {
    case "lead":
      return (
        <button
          onClick={handleMatch}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Cocokkan Provider
        </button>
      );
    
    case "matched":
      return (
        <button
          onClick={handleGenerateProposal}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
        >
          Hasilkan Proposal
        </button>
      );
    
    case "proposed":
      return (
        <div className="flex gap-2">
          <button
            onClick={handleAccept}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            Terima
          </button>
          <button
            onClick={handleReject}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Tolak
          </button>
        </div>
      );
    
    default:
      return null;
  }
}