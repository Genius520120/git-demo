"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface NewFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parentId?: string | null;
  siblingNames?: string[];
  onSubmit: (data: { name: string; parentId?: string | null }) => Promise<void>;
}

export function NewFolderDialog({
  open,
  onOpenChange,
  parentId = null,
  siblingNames = [],
  onSubmit,
}: NewFolderDialogProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Folder name is required");
      return false;
    }
    if (siblingNames.some((n) => n.toLowerCase() === trimmed.toLowerCase())) {
      setError("A folder with this name already exists in this location");
      return false;
    }
    setError("");
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit({ name: name.trim(), parentId });
      setName("");
      setError("");
      onOpenChange(false);
    } catch {
      setError("Failed to create folder");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setName("");
      setError("");
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{parentId ? "New Subfolder" : "New Folder"}</DialogTitle>
        </DialogHeader>
        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Folder Name <span className="text-destructive">*</span>
          </label>
          <Input
            placeholder="Enter folder name..."
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSubmit();
              }
            }}
            autoFocus
          />
          {error && (
            <span className="mt-1 text-xs text-destructive">{error}</span>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Creating..." : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
