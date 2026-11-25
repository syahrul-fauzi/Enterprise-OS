"use client";

import { useState } from "react";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";
import { Button, Input, TextArea, SelectDropdown, SelectDropdownTrigger, SelectDropdownValue, SelectDropdownContent, SelectDropdownItem, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@repo/presentation/ui-system";

interface ProviderCreateFormProps {
  sessionId: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
  open: boolean;
  onClose: () => void;
}

export function ProviderCreateForm({ sessionId, tenantId, workspaceId, actorId, open, onClose }: ProviderCreateFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [capability, setCapability] = useState("reverse_engineering");
  const [status, setStatus] = useState("pending");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name) return;
    
    setSubmitting(true);
    try {
      await capabilityRegistry.execute("commerce-product", "provider.create", {
        name,
        description,
        capability,
        status
      }, {
        session_id: sessionId,
        tenant_id: tenantId,
        workspace_id: workspaceId,
        actor_id: actorId
      });
      
      window.dispatchEvent(new CustomEvent('providers:refresh'));
      onClose();
      resetForm();
    } catch (error) {
      console.error("Failed to create provider:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setCapability("reverse_engineering");
    setStatus("pending");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Tambah Provider Baru</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Nama Provider</label>
            <Input
              value={name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
              placeholder="Masukkan nama provider"
              disabled={submitting}
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Deskripsi</label>
            <TextArea
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
              placeholder="Deskripsi kapabilitas provider"
              disabled={submitting}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Kapabilitas</label>
              <SelectDropdown value={capability} onValueChange={setCapability} disabled={submitting}>
                <SelectDropdownTrigger>
                  <SelectDropdownValue placeholder="Pilih kapabilitas" />
                </SelectDropdownTrigger>
                <SelectDropdownContent>
                  <SelectDropdownItem value="reverse_engineering">Reverse Engineering</SelectDropdownItem>
                  <SelectDropdownItem value="manufacturing">Manufacturing</SelectDropdownItem>
                  <SelectDropdownItem value="repair">Repair</SelectDropdownItem>
                  <SelectDropdownItem value="consulting">Consulting</SelectDropdownItem>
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
                  <SelectDropdownItem value="pending">Pending</SelectDropdownItem>
                  <SelectDropdownItem value="verified">Verified</SelectDropdownItem>
                  <SelectDropdownItem value="inactive">Inactive</SelectDropdownItem>
                </SelectDropdownContent>
              </SelectDropdown>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button onClick={handleSubmit} disabled={submitting || !name}>
            {submitting ? "Menyimpan..." : "Simpan Provider"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}