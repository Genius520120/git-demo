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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Folder, ChevronRight, ChevronDown } from "lucide-react";
import type { Folder as FolderType, FolderTree } from "@/types";
import { buildFolderTree } from "@/lib/folder-utils";

interface MoveToFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folders: FolderType[];
  currentFolderId?: string | null;
  onMove: (targetFolderId: string | null) => Promise<void>;
}

function FolderTreeSelector({
  nodes,
  depth,
  selectedId,
  onSelect,
}: {
  nodes: FolderTree[];
  depth: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <>
      {nodes.map((node) => {
        const hasChildren = node.children.length > 0;
        const isExpanded = expandedIds.has(node.id);
        const isSelected = selectedId === node.id;
        const paddingLeft = 8 + depth * 16;

        return (
          <div key={node.id}>
            <div
              className={`flex items-center gap-1 rounded-md px-1 py-1.5 text-sm cursor-pointer hover:bg-accent ${
                isSelected ? "bg-accent text-accent-foreground" : ""
              }`}
              style={{ paddingLeft }}
              onClick={() => onSelect(node.id)}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (hasChildren) toggleExpand(node.id);
                }}
                className="flex size-5 shrink-0 items-center justify-center"
              >
                {hasChildren ? (
                  isExpanded ? (
                    <ChevronDown className="size-3.5" />
                  ) : (
                    <ChevronRight className="size-3.5" />
                  )
                ) : (
                  <span className="size-3.5" />
                )}
              </button>
              <Folder className="size-4 shrink-0" style={{ color: node.color }} />
              <span className="truncate">{node.name}</span>
            </div>
            {isExpanded && hasChildren && (
              <FolderTreeSelector
                nodes={node.children}
                depth={depth + 1}
                selectedId={selectedId}
                onSelect={onSelect}
              />
            )}
          </div>
        );
      })}
    </>
  );
}

export function MoveToFolderDialog({
  open,
  onOpenChange,
  folders,
  currentFolderId,
  onMove,
}: MoveToFolderDialogProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const tree = React.useMemo(() => buildFolderTree(folders), [folders]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await onMove(selectedId);
      onOpenChange(false);
    } catch {
      // Error handled by caller
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) setSelectedId(null);
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Move to Folder</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <button
            className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent ${
              selectedId === null ? "bg-accent text-accent-foreground" : ""
            }`}
            onClick={() => setSelectedId(null)}
          >
            <Folder className="size-4 text-muted-foreground" />
            <span>No folder (Uncategorized)</span>
          </button>
          <ScrollArea className="max-h-[300px]">
            <FolderTreeSelector
              nodes={tree}
              depth={0}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </ScrollArea>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting || selectedId === currentFolderId}
          >
            {submitting ? "Moving..." : "Move"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
