"use client";

import { useEffect, useState } from "react";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";

interface ProviderPageProps {}

export default function ProviderPage({}: ProviderPageProps) {
  const [viewProjection, setViewProjection] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [providerName, setProviderName] = useState("");
  const [providerEmail, setProviderEmail] = useState("");
  const [providerPhone, setProviderPhone] = useState("");
  const [providerCompany, setProviderCompany] = useState("");
  const [selectedOfferTemplate, setSelectedOfferTemplate] = useState("O1");
  const [offerComplexity, setOfferComplexity] = useState(1);
  const [offerMaterial, setOfferMaterial] = useState("standard");
  const [offerUrgency, setOfferUrgency] = useState("normal");
  const [calculatedOffer, setCalculatedOffer] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [matchingProviders, setMatchingProviders] = useState<any[]>([]);
  const [pipelines, setPipelines] = useState<any[]>([]);
  const [loadingPipelines, setLoadingPipelines] = useState(false);

  useEffect(() => {
    const loadViewProjection = async () => {
      try {
        const response = await fetch("/api/capabilities/commerce-product/listOffers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ actorRole: "provider" }),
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
          actor_id: "actor-provider-001"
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

  const handleRegisterProvider = async () => {
    if (!providerName.trim() || !providerEmail.trim()) return;
    setIsSubmitting(true);
    try {
      const context = {
        tenant_id: "tenant-commsme-001",
        workspace_id: "workspace-commsme-001",
        actor_id: "actor-provider-001"
      };
      const result = await capabilityRegistry.invokeAsync("commerce-product", "provider.register", {
        name: providerName,
        email: providerEmail,
        phone: providerPhone,
        company: providerCompany,
        capabilities: ["reverse-engineering", "3d-scanning", "cnc-machining"]
      }, context);
      console.log("[ProviderPage] Provider registered successfully:", result);
      setProviderName("");
      setProviderEmail("");
      setProviderPhone("");
      setProviderCompany("");
      setShowRegisterForm(false);
      window.dispatchEvent(new CustomEvent('provider:registered', { detail: result }));
    } catch (err) {
      console.error("[ProviderPage] Failed to register provider:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMatchProviders = async () => {
    try {
      const context = {
        tenant_id: "tenant-commsme-001",
        workspace_id: "workspace-commsme-001",
        actor_id: "actor-provider-001"
      };
      const result = await capabilityRegistry.invokeAsync("commerce-product", "provider.match", {
        requiredCapability: "reverse-engineering"
      }, context);
      console.log("[ProviderPage] Matching providers found:", result);
      setMatchingProviders(result.matchingProviders);
    } catch (err) {
      console.error("[ProviderPage] Failed to match providers:", err);
    }
  };

  const handleCalculateOffer = async () => {
    try {
      const context = {
        tenant_id: "tenant-commsme-001",
        workspace_id: "workspace-commsme-001",
        actor_id: "actor-provider-001"
      };
      const result = await capabilityRegistry.invokeAsync("commerce-product", "offer.calculate", {
        templateCode: selectedOfferTemplate,
        complexity: offerComplexity,
        material: offerMaterial,
        urgency: offerUrgency
      }, context);
      console.log("[ProviderPage] Offer calculated successfully:", result);
      setCalculatedOffer(result);
    } catch (err) {
      console.error("[ProviderPage] Failed to calculate offer:", err);
    }
  };

  const handleCreateOffer = async () => {
    if (!calculatedOffer) return;
    setIsSubmitting(true);
    try {
      const context = {
        tenant_id: "tenant-commsme-001",
        workspace_id: "workspace-commsme-001",
        actor_id: "actor-provider-001"
      };
      const result = await capabilityRegistry.invokeAsync("commerce-product", "offer.create", {
        templateCode: selectedOfferTemplate,
        complexity: offerComplexity,
        material: offerMaterial,
        urgency: offerUrgency,
        calculatedPrice: calculatedOffer.totalPrice,
        calculatedLeadTimeDays: calculatedOffer.leadTimeDays
      }, context);
      console.log("[ProviderPage] Offer created successfully:", result);
      setShowOfferForm(false);
      setCalculatedOffer(null);
      window.dispatchEvent(new CustomEvent('offer:created', { detail: result }));
    } catch (err) {
      console.error("[ProviderPage] Failed to create offer:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="p-8">Loading Provider view...</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">COMMSME — Provider Portal</h1>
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
      
      {showRegisterForm ? (
        <div className="mb-6 p-4 border rounded">
          <h3 className="font-semibold mb-4">Register New Provider Profile</h3>
          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Provider Name *</label>
              <input
                type="text"
                value={providerName}
                onChange={(e) => setProviderName(e.target.value)}
                placeholder="e.g., PT Teknik Presisi Indonesia"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input
                type="email"
                value={providerEmail}
                onChange={(e) => setProviderEmail(e.target.value)}
                placeholder="engineering@teknikpresisi.co.id"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="tel"
                value={providerPhone}
                onChange={(e) => setProviderPhone(e.target.value)}
                placeholder="+62-21-555-1234"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
              <input
                type="text"
                value={providerCompany}
                onChange={(e) => setProviderCompany(e.target.value)}
                placeholder="PT Teknik Presisi Indonesia"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowRegisterForm(false)}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRegisterProvider}
                disabled={isSubmitting || !providerName.trim() || !providerEmail.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Registering..." : "Register Provider"}
              </button>
            </div>
          </div>
        </div>
      ) : showOfferForm ? (
        <div className="mb-6 p-4 border rounded">
          <h3 className="font-semibold mb-4">Create New Offer</h3>
          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Offer Template *</label>
              <select
                value={selectedOfferTemplate}
                onChange={(e) => setSelectedOfferTemplate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="O1">O1 - Reverse Engineering Basic</option>
                <option value="O2">O2 - Reverse Engineering Standard</option>
                <option value="O3">O3 - Reverse Engineering Advanced</option>
                <option value="O4">O4 - Reverse Engineering Production</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Complexity Level *</label>
              <input
                type="number"
                min="1"
                max="5"
                value={offerComplexity}
                onChange={(e) => setOfferComplexity(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Material Type *</label>
              <select
                value={offerMaterial}
                onChange={(e) => setOfferMaterial(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="standard">Standard Material</option>
                <option value="premium">Premium Material</option>
                <option value="special">Special Material</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Urgency *</label>
              <select
                value={offerUrgency}
                onChange={(e) => setOfferUrgency(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="normal">Normal Lead Time</option>
                <option value="fast">Fast Track</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowOfferForm(false)}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCalculateOffer}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Calculate Offer
              </button>
            </div>
            {calculatedOffer && (
              <div className="p-4 border rounded bg-green-50">
                <h4 className="font-semibold mb-2">Calculated Offer:</h4>
                <p className="text-lg font-bold">Total Price: Rp {calculatedOffer.totalPrice.toLocaleString()}</p>
                <p className="text-sm">Lead Time: {calculatedOffer.leadTimeDays} hari</p>
                <p className="text-sm">Template: {calculatedOffer.templateName}</p>
                <button
                  onClick={handleCreateOffer}
                  disabled={isSubmitting}
                  className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? "Creating..." : "Confirm & Create Offer"}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          <button 
            onClick={() => setShowRegisterForm(true)}
            className="p-4 border rounded hover:bg-gray-50 text-left"
          >
            Register Provider Profile
          </button>
          <button 
            onClick={() => setShowOfferForm(true)}
            className="p-4 border rounded hover:bg-gray-50 text-left"
          >
            Create New Offer
          </button>
          <button className="p-4 border rounded hover:bg-gray-50 text-left">View My Offers</button>
          <button 
            onClick={handleMatchProviders}
            className="p-4 border rounded hover:bg-gray-50 text-left"
          >
            View Pipeline Matches
          </button>
        </div>
      )}
      
      {matchingProviders.length > 0 && (
        <div className="mt-6 p-4 border rounded">
          <h3 className="font-semibold mb-4">Matching Providers ({matchingProviders.length})</h3>
          <div className="grid gap-3">
            {matchingProviders.map((provider, i) => (
              <div key={i} className="p-3 border rounded">
                <p className="font-medium">{provider.name}</p>
                <p className="text-sm text-gray-600">{provider.email}</p>
                <p className="text-xs text-gray-500">Status: {provider.verificationStatus}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Pipeline Overview</h2>
        {loadingPipelines ? (
          <div className="p-4 border rounded">Loading pipelines...</div>
        ) : pipelines.length === 0 ? (
          <div className="p-4 border rounded text-gray-600">No pipeline items yet.</div>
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