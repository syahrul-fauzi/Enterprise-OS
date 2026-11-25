"use client";

import React, { useState, useEffect } from "react";
import { CommerceDashboard } from "../components/CommerceDashboard.js";
import { DemandIntakeList } from "../components/DemandIntakeList.js";
import { DemandIntakeCreateForm } from "../components/DemandIntakeCreateForm.js";
import { ProviderList } from "../components/ProviderList.js";
import { ProviderCreateForm } from "../components/ProviderCreateForm.js";
import { OfferList } from "../components/OfferList.js";
import { OfferCreateForm } from "../components/OfferCreateForm.js";
import { PipelineList } from "../components/PipelineList.js";
import { PipelineCreateForm } from "../components/PipelineCreateForm.js";
import { BusinessIntelligenceDashboard } from "../components/BusinessIntelligenceDashboard.js";

interface SessionContext {
  sessionId: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
}

export function CommerceWorkspace() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [session, setSession] = useState<SessionContext | null>(null);

  useEffect(() => {
    const cookie = document.cookie;
    const sessionCookie = cookie.split(";").find(c => c.trim().startsWith("workspace-session="));
    if (sessionCookie) {
      try {
        const sessionValue = sessionCookie.split("=")[1];
        if (sessionValue) {
          const decoded = JSON.parse(atob(sessionValue as string));
          setSession(decoded);
        }
      } catch(e) {
        console.error("[CommerceWorkspace] Failed to decode session:", e);
      }
    }
  }, []);

  const tabs = [
    { id: "dashboard", label: "Dashboard" },
    { id: "demand", label: "Demand Intake" },
    { id: "provider", label: "Provider" },
    { id: "offer", label: "Penawaran" },
    { id: "pipeline", label: "Pipeline" },
    { id: "bi", label: "Business Intelligence" },
  ];

  const getCreateButtonLabel = () => {
    switch (activeTab) {
      case "demand": return "Buat Demand Intake";
      case "provider": return "Daftarkan Provider";
      case "offer": return "Buat Penawaran";
      case "pipeline": return "Buat Pipeline";
      default: return "Buat Baru";
    }
  };

  const shouldShowCreateButton = () => {
    return ["demand", "provider", "offer", "pipeline"].includes(activeTab);
  };

  const renderCreateForm = () => {
    if (!session) return null;

    const formProps = {
      onClose: () => setShowCreateForm(false),
      sessionId: session.sessionId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
      actorId: session.actorId,
    };

    switch (activeTab) {
      case "demand":
        return <DemandIntakeCreateForm {...formProps} isOpen={showCreateForm} />;
      case "provider":
        return <ProviderCreateForm {...formProps} open={showCreateForm} />;
      case "offer":
        return <OfferCreateForm {...formProps} open={showCreateForm} />;
      case "pipeline":
        return <PipelineCreateForm {...formProps} open={showCreateForm} />;
      default:
        return null;
    }
  };

  const renderTabContent = () => {
    if (!session) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="animate-pulse text-gray-500">Memuat sesi kerja...</div>
        </div>
      );
    }

    const componentProps = {
      sessionId: session.sessionId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
      actorId: session.actorId,
    };

    switch (activeTab) {
      case "dashboard":
        return <CommerceDashboard {...componentProps} />;
      case "demand":
        return <DemandIntakeList {...componentProps} />;
      case "provider":
        return <ProviderList {...componentProps} />;
      case "offer":
        return <OfferList {...componentProps} />;
      case "pipeline":
        return <PipelineList {...componentProps} />;
      case "bi":
        return <BusinessIntelligenceDashboard {...componentProps} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">COMMSME Problem-to-Production</h1>
            <p className="text-sm text-gray-600 mt-1">Vertical Slice — Spare Part Recovery / Reverse Engineering</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
              Development Mode
            </span>
            <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
              Vertical Slice Active
            </span>
          </div>
        </div>
      </header>

      <div className="border-b border-gray-200 bg-white">
        <nav className="flex gap-1 px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setShowCreateForm(false);
              }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <main className="p-6">
        {shouldShowCreateButton() && (
          <div className="mb-4 flex justify-end">
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              {getCreateButtonLabel()}
            </button>
          </div>
        )}

        {renderCreateForm()}
        {renderTabContent()}
      </main>
    </div>
  );
}