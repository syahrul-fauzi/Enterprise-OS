"use client";

import React, { useState } from "react";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";

const DEMAND_CATEGORIES = [
  "spare-part-recovery",
  "reverse-engineering",
  "custom-manufacturing",
  "quality-assurance",
  "technical-consulting"
] as const;

type DemandCategory = typeof DEMAND_CATEGORIES[number];

interface DemandIntakeCreateFormProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
}

export function DemandIntakeCreateForm({ 
  isOpen, 
  onClose, 
  sessionId,
  tenantId,
  workspaceId,
  actorId
}: DemandIntakeCreateFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<DemandCategory>("spare-part-recovery");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      const workId = `work-demand-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      await capabilityRegistry.execute("commerce-product", "demand-intake.create", {
        title,
        description,
        category,
        workId
      }, {
        session_id: sessionId,
        tenant_id: tenantId,
        workspace_id: workspaceId,
        actor_id: actorId
      });

      setTitle("");
      setDescription("");
      setCategory("spare-part-recovery");
      setAttachments([]);
      onClose();
      
      window.dispatchEvent(new CustomEvent('demands:refresh'));
      console.log("[DemandIntakeCreateForm] Demand submitted successfully");
    } catch (err) {
      console.error("[DemandIntakeCreateForm] Failed to submit demand:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-6 border-b pb-4">
          <h2 className="text-2xl font-bold">Submit Permintaan Layanan</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
            aria-label="Tutup form"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Judul Permintaan *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Permintaan spare part gearbox housing"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kategori Layanan *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as DemandCategory)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              {DEMAND_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Detail *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan detail permintaan, spesifikasi teknis, foto, atau file desain yang dibutuhkan..."
              rows={5}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lampiran (Foto/File Desain)</label>
            <input
              type="file"
              multiple
              accept="image/*,.step,.stl,.pdf"
              onChange={(e) => setAttachments(Array.from(e.target.files || []))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
            {attachments.length > 0 && (
              <p className="text-sm text-gray-600 mt-1">{attachments.length} file dipilih</p>
            )}
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed"
            >
              {loading ? "Mengirim..." : "Kirim Permintaan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}