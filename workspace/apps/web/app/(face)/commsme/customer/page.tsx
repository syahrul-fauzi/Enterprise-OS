"use client";

import { useEffect, useState } from "react";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";

interface CustomerPageProps {}

export default function CustomerPage({}: CustomerPageProps) {
  const [viewProjection, setViewProjection] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [demandTitle, setDemandTitle] = useState("");
  const [demandDescription, setDemandDescription] = useState("");
  const [showDemandForm, setShowDemandForm] = useState(false);
  const [pipelines, setPipelines] = useState<any[]>([]);
  const [loadingPipelines, setLoadingPipelines] = useState(false);

  useEffect(() => {
    const loadViewProjection = async () => {
      try {
        const response = await fetch("/api/capabilities/commerce-product/listDemandIntakes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ actorRole: "customer" }),
        });
        const data = await response.json();
        setViewProjection(data.viewProjection);
      } catch (error) {
        console.error("Failed to load view projection:", error);
      } finally {
        setIsLoading(false);
      }
    };

    const loadPipelines = async () => {
      setLoadingPipelines(true);
      try {
        const context = {
          tenant_id: "tenant-commsme-001",
          workspace_id: "workspace-commsme-001",
          actor_id: "actor-customer-001"
        };
        const result = await capabilityRegistry.invokeAsync("commerce-product", "pipeline.list", {}, context);
        setPipelines(result.pipelines || []);
      } catch (error) {
        console.error("Failed to load pipelines:", error);
      } finally {
        setLoadingPipelines(false);
      }
    };

    loadViewProjection();
    loadPipelines();
  }, []);

  const handleSubmitDemand = async () => {
    if (!demandTitle.trim() || !demandDescription.trim()) return;

    setIsSubmitting(true);
    try {
      const context = {
        tenant_id: "tenant-commsme-001",
        workspace_id: "workspace-commsme-001",
        actor_id: "actor-customer-001"
      };

      const result = await capabilityRegistry.invokeAsync("commerce-product", "demand-intake.create", {
        title: demandTitle,
        description: demandDescription,
        category: "spare-part-recovery",
        price: 1500000,
        sku: `SPARE-${Date.now()}`,
        stockQuantity: 1,
        workId: `work-demand-${Date.now()}`
      }, context);

      console.log("[CustomerPage] Demand intake created successfully:", result);
      setDemandTitle("");
      setDemandDescription("");
      setShowDemandForm(false);
      window.dispatchEvent(new CustomEvent('demand-intake:created', { detail: result }));
    } catch (err) {
      console.error("[CustomerPage] Failed to submit demand:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="p-8">Loading Customer view...</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">COMMSME — Customer Portal</h1>
      {viewProjection && (
        <div className="mb-6 p-4 border rounded">
          <h3 className="font-semibold mb-2">Allowed Actions:</h3>
          <ul className="list-disc pl-5">
            {viewProjection.allowedActions?.map((action: string, i: number) => (
              <li key={i}>{action}</li>
            ))}
          </ul>
        </div>
      )}
      
      {showDemandForm ? (
        <div className="mb-6 p-4 border rounded">
          <h3 className="font-semibold mb-4">Submit New Spare Part Recovery Demand</h3>
          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Demand Title *</label>
              <input
                type="text"
                value={demandTitle}
                onChange={(e) => setDemandTitle(e.target.value)}
                placeholder="e.g., Gearbox Housing Recovery"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
              <textarea
                value={demandDescription}
                onChange={(e) => setDemandDescription(e.target.value)}
                placeholder="Describe the spare part recovery requirements, include photos or design files if available..."
                rows={4}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDemandForm(false)}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitDemand}
                disabled={isSubmitting || !demandTitle.trim() || !demandDescription.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Submitting..." : "Submit Demand Intake"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          <button 
            onClick={() => setShowDemandForm(true)}
            className="p-4 border rounded hover:bg-gray-50 text-left"
          >
            Submit New Demand Intake
          </button>
          <button className="p-4 border rounded hover:bg-gray-50 text-left">View My Demands</button>
          <button className="p-4 border rounded hover:bg-gray-50 text-left">View Offers</button>
          <button className="p-4 border rounded hover:bg-gray-50 text-left">View Proposals</button>
        </div>
      )}
      
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">My Pipeline Status</h2>
        {loadingPipelines ? (
          <div className="p-4 border rounded">Loading pipelines...</div>
        ) : pipelines.length === 0 ? (
          <div className="p-4 border rounded text-gray-600">No pipeline items yet. Submit a demand to start the process.</div>
        ) : (
          <div className="grid gap-4">
            {pipelines.map((pipeline, i) => (
              <div key={i} className="p-4 border rounded">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold">{pipeline.demandTitle || "Pipeline Item"}</h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    pipeline.status === "lead" ? "bg-blue-100 text-blue-800" :
                    pipeline.status === "matched" ? "bg-green-100 text-green-800" :
                    pipeline.status === "quoted" ? "bg-yellow-100 text-yellow-800" :
                    pipeline.status === "proposed" ? "bg-purple-100 text-purple-800" :
                    pipeline.status === "accepted" ? "bg-green-200 text-green-900" :
                    "bg-red-100 text-red-800"
                  }`}>
                    {pipeline.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">Score: {pipeline.score || 0}/100</p>
                {pipeline.proposal && (
                  <div className="mt-2 p-3 bg-gray-50 rounded">
                    <p className="text-sm font-medium">Proposal Details:</p>
                    <p className="text-sm">Price: Rp {pipeline.proposal.price?.toLocaleString() || "N/A"}</p>
                    <p className="text-sm">Lead Time: {pipeline.proposal.leadTimeDays || "N/A"} days</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}