"use client";

import { useState } from "react";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";
import { Button, Input, TextArea, SelectDropdown, SelectDropdownContent, SelectDropdownItem, SelectDropdownTrigger, SelectDropdownValue, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@repo/presentation/ui-system";

interface OfferCreateFormProps {
  sessionId: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
  open: boolean;
  onClose: () => void;
  workId?: string;
}

export function OfferCreateForm({ sessionId, tenantId, workspaceId, actorId, open, onClose, workId }: OfferCreateFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("O1");
  const [price, setPrice] = useState("");
  const [leadTime, setLeadTime] = useState("");
  const [status, setStatus] = useState("draft");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title || !price || !leadTime) return;
    
    setSubmitting(true);
    try {
      await capabilityRegistry.execute("commerce-product", "offer.create", {
        title,
        description,
        type,
        price: parseFloat(price),
        lead_time: leadTime,
        status,
        work_id: workId
      }, {
        session_id: sessionId,
        tenant_id: tenantId,
        workspace_id: workspaceId,
        actor_id: actorId
      });
      
      window.dispatchEvent(new CustomEvent('offers:refresh'));
      onClose();
      resetForm();
    } catch (error) {
      console.error("Failed to create offer:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setType("O1");
    setPrice("");
    setLeadTime("");
    setStatus("draft");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Buat Penawaran Baru</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Judul Penawaran</label>
            <Input
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
              placeholder="Masukkan judul penawaran"
              disabled={submitting}
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Deskripsi</label>
            <TextArea
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
              placeholder="Deskripsi detail penawaran"
              disabled={submitting}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Tipe Penawaran</label>
              <SelectDropdown value={type} onValueChange={setType} disabled={submitting}>
                <SelectDropdownTrigger>
                  <SelectDropdownValue placeholder="Pilih tipe" />
                </SelectDropdownTrigger>
                <SelectDropdownContent>
                  <SelectDropdownItem value="O1">O1 - Reverse Engineering</SelectDropdownItem>
                  <SelectDropdownItem value="O2">O2 - Manufacturing</SelectDropdownItem>
                  <SelectDropdownItem value="O3">O3 - Repair</SelectDropdownItem>
                  <SelectDropdownItem value="O4">O4 - Consulting</SelectDropdownItem>
                </SelectDropdownContent>
              </SelectDropdown>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <SelectDropdown value={status} onValueChange={setStatus} disabled={submitting}>
                <SelectDropdownTrigger>
                  <SelectDropdownValue placeholder="Pilih status" />
                </SelectDropdownTrigger>
                <SelectDropdownContent>
                  <SelectDropdownItem value="draft">Draft</SelectDropdownItem>
                  <SelectDropdownItem value="active">Active</SelectDropdownItem>
                  <SelectDropdownItem value="archived">Archived</SelectDropdownItem>
                </SelectDropdownContent>
              </SelectDropdown>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Harga (Rp)</label>
              <Input
                type="number"
                value={price}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPrice(e.target.value)}
                placeholder="0"
                disabled={submitting}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Lead Time</label>
              <Input
                value={leadTime}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLeadTime(e.target.value)}
                placeholder="contoh: 7 hari"
                disabled={submitting}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button onClick={handleSubmit} disabled={submitting || !title || !price || !leadTime}>
            {submitting ? "Menyimpan..." : "Simpan Penawaran"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}