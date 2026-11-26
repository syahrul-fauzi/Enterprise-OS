import { NextResponse } from "next/server";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";

export async function GET(request: Request) {
  try {
    // Get all registered capabilities from capabilityRegistry
    const registeredCapabilities = capabilityRegistry.getAllCapabilities();
    
    // Transform capabilities into descriptor format
    const capabilities = registeredCapabilities.map(cap => ({
      capabilityId: cap.capabilityId,
      commandName: cap.commandName,
      label: cap.label || `${cap.capabilityId}.${cap.commandName}`,
      icon: cap.icon || "action"
    }));
    
    // Fallback capabilities if registry is empty
    if (capabilities.length === 0) {
      capabilities.push(
        {
          capabilityId: "universal",
          commandName: "create-work",
          label: "Buat Pekerjaan Baru",
          icon: "plus"
        },
        {
          capabilityId: "universal",
          commandName: "refresh-status",
          label: "Perbarui Status",
          icon: "refresh"
        },
        {
          capabilityId: "legal-case",
          commandName: "verify-document",
          label: "Verifikasi Dokumen",
          icon: "check-circle"
        },
        {
          capabilityId: "investment-case",
          commandName: "run-due-diligence",
          label: "Jalankan Due Diligence",
          icon: "search"
        }
      );
    }
    
    return NextResponse.json({ capabilities });
  } catch (error) {
    console.error("[Capabilities API] Failed to fetch capabilities:", error);
    // Return fallback capabilities on error
    return NextResponse.json({
      capabilities: [
        {
          capabilityId: "universal",
          commandName: "create-work",
          label: "Buat Pekerjaan Baru",
          icon: "plus"
        },
        {
          capabilityId: "universal",
          commandName: "refresh-status",
          label: "Perbarui Status",
          icon: "refresh"
        }
      ]
    }, { status: 200 });
  }
}