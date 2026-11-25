"use client";

import { useState } from "react";
import { capabilityRegistry } from "@repo/core-kernel/registry/capability-command-registry";
import { Button, Input, TextArea, SelectDropdown, SelectDropdownTrigger, SelectDropdownValue, SelectDropdownContent, SelectDropdownItem, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@repo/presentation/ui-system";

interface PipelineCreateFormProps {
  sessionId: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
  open: boolean;
  onClose: () => void;
  demandId?: string;
}

export function PipelineCreateForm({ sessionId, tenantId, workspaceId, actorId, open, onClose, demandId }: PipelineCreateFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [stage, setStage] = useState("lead");
  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title) return;
    
    setSubmitting(true);
    try {
      await capabilityRegistry.execute("commerce-product", "pipeline.create", {
        title,
        description,
        stage,
        value: value ? parseFloat(value) : null,
        demand_id: demandId
      }, {
        session_id: sessionId,
        tenant_id: tenantId,
        workspace_id: workspaceId,
        actor_id: actorId
      });
      
      window.dispatchEvent(new CustomEvent('pipelines:refresh'));
      onClose();
      resetForm();
    } catch (error) {
      console.error("Failed to create pipeline:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setStage("lead");
    setValue("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Buat Pipeline Baru</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Judul Pipeline</label>
            <Input
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
              placeholder="Masukkan judul pipeline"
              disabled={submitting}
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Deskripsi</label>
            <TextArea
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
              placeholder="Deskripsi pipeline"
              disabled={submitting}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Tahap</label>
              <SelectDropdown value={stage} onValueChange={setStage} disabled={submitting}>
                <SelectDropdownTrigger>
                  <SelectDropdownValue placeholder="Pilih tahap" />
                </SelectDropdownTrigger>
                <SelectDropdownContent>
                  <SelectDropdownItem value="lead">Lead</SelectDropdownItem>
                  <SelectDropdownItem value="assessment">Assessment</SelectDropdownItem>
                  <SelectDropdownItem value="proposal">Proposal</SelectDropdownItem>
                  <SelectDropdownItem value="negotiation">Negotiation</SelectDropdownItem>
                  <SelectDropdownItem value="won">Won</SelectDropdownItem>
                  <SelectDropdownItem value="lost">Lost</SelectDropdownItem>
                </SelectDropdownContent>
              </SelectDropdown>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Nilai (Rp)</label>
              <Input
                type="number"
                value={value}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value)}
                placeholder="0"
                disabled={submitting}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button onClick={handleSubmit} disabled={submitting || !title}>
            {submitting ? "Menyimpan..." : "Simpan Pipeline"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}