"use client";

import React, { useState, useCallback, useMemo } from "react";
import {
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Star,
  Trash2,
  Plus,
  MoreHorizontal,
  Inbox,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useApp } from "@/stores/AppContext";
import { FolderItem } from "./FolderItem";
import { NewFolderDialog } from "./NewFolderDialog";
import type { Folder as FolderType, FolderTree, Prompt } from "@/types";
import { buildFolderTree, getPromptCountByFolder } from "@/lib/folder-utils";
import { createFolder, updateFolder, deleteFolder } from "@/lib/data";
import { toastSuccess, toastError } from "@/hooks/useToastActions";

interface VirtualFolder {
  id: string;
  name: string;
  icon: React.ReactNode;
}

const VIRTUAL_FOLDERS: VirtualFolder[] = [
  { id: "__all__", name: "All Prompts", icon: <Inbox className="size-4" /> },
  { id: "__favorites__", name: "Favorites", icon: <Star className="size-4" /> },
  { id: "__trash__", name: "Trash", icon: <Trash2 className="size-4" /> },
  { id: "__uncategorized__", name: "Uncategorized", icon: <Folder className="size-4" /> },
];

interface FolderSidebarProps {
  folders: FolderType[];
  prompts?: Prompt[];
  onDataChange?: () => void;
}

export function FolderSidebar({ folders, prompts = [], onDataChange }: FolderSidebarProps) {
  const { state, setSelectedFolder } = useApp();
  const { selectedFolderId } = state;
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [newFolderDialogOpen, setNewFolderDialogOpen] = useState(false);
  const [newFolderParentId, setNewFolderParentId] = useState<string | null>(null);

  const tree = buildFolderTree(folders);

  const toggleExpanded = useCallback((folderId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  }, []);

  const handleFolderClick = useCallback(
    (folderId: string | null) => {
      setSelectedFolder(folderId);
    },
    [setSelectedFolder]
  );

  const handleCreateFolder = useCallback(
    async (data: { name: string; parentId?: string | null }) => {
      try {
        await createFolder({
          name: data.name,
          parentId: data.parentId ?? null,
        });
        toastSuccess("Folder created");
        onDataChange?.();
        if (data.parentId) {
          setExpandedIds((prev) => new Set(prev).add(data.parentId!));
        }
      } catch {
        toastError("Failed to create folder");
      }
    },
    [onDataChange]
  );

  const handleRenameFolder = useCallback(
    async (id: string, name: string) => {
      try {
        await updateFolder(id, { name });
        toastSuccess("Folder renamed");
        onDataChange?.();
      } catch {
        toastError("Failed to rename folder");
      }
    },
    [onDataChange]
  );

  const handleDeleteFolder = useCallback(
    async (id: string, option: "move-to-parent" | "delete-prompts") => {
      try {
        const folder = folders.find((f) => f.id === id);
        if (!folder) return;

        if (option === "move-to-parent" && folder.parentId) {
          // Move prompts to parent folder before deleting
          const { db } = await import("@/lib/db");
          await db.prompts.where("folderId").equals(id).modify({ folderId: folder.parentId });
        }

        await deleteFolder(id);
        toastSuccess("Folder deleted");
        if (selectedFolderId === id) {
          setSelectedFolder(folder.parentId || "__all__");
        }
        onDataChange?.();
      } catch {
        toastError("Failed to delete folder");
      }
    },
    [folders, onDataChange, selectedFolderId, setSelectedFolder]
  );

  const handleAddSubfolder = useCallback(
    (parentId: string) => {
      setNewFolderParentId(parentId);
      setNewFolderDialogOpen(true);
    },
    []
  );

  // Get sibling names for duplicate validation
  const getSiblingNames = useCallback(
    (parentId: string | null): string[] => {
      return folders
        .filter((f) => f.parentId === parentId)
        .map((f) => f.name);
    },
    [folders]
  );

  const renderTree = (nodes: FolderTree[], depth: number = 0) => {
    return nodes.map((node) => (
      <FolderItem
        key={node.id}
        folder={node}
        depth={depth}
        isExpanded={expandedIds.has(node.id)}
        isSelected={selectedFolderId === node.id}
        promptCount={getPromptCountByFolder(prompts, node.id, folders)}
        onToggleExpand={() => toggleExpanded(node.id)}
        onSelect={() => handleFolderClick(node.id)}
        hasChildren={node.children.length > 0}
        siblingNames={getSiblingNames(node.parentId)}
        onRename={handleRenameFolder}
        onDelete={handleDeleteFolder}
        onAddSubfolder={handleAddSubfolder}
      >
        {node.children.length > 0 && renderTree(node.children, depth + 1)}
      </FolderItem>
    ));
  };

  // Root-level sibling names for new folder dialog
  const rootSiblingNames = useMemo(
    () => folders.filter((f) => !f.parentId).map((f) => f.name),
    [folders]
  );

  return (
    <div className="flex h-full flex-col">
      {/* Virtual folders */}
      <div className="px-2 py-2">
        {VIRTUAL_FOLDERS.map((vf) => (
          <button
            key={vf.id}
            onClick={() => handleFolderClick(vf.id)}
            className={`
              flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm
              transition-colors hover:bg-sidebar-accent
              ${selectedFolderId === vf.id ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground"}
            `}
          >
            {vf.icon}
            <span className="flex-1 text-left">{vf.name}</span>
          </button>
        ))}
      </div>

      <Separator />

      {/* Folder tree header */}
      <div className="flex items-center justify-between px-3 py-2">
        <span className="text-xs font-medium uppercase text-muted-foreground">
          Folders
        </span>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Add folder"
          onClick={() => {
            setNewFolderParentId(null);
            setNewFolderDialogOpen(true);
          }}
        >
          <Plus className="size-3.5" />
        </Button>
      </div>

      {/* Folder tree */}
      <ScrollArea className="flex-1">
        <div className="px-2 pb-2">
          {tree.length > 0 ? (
            renderTree(tree)
          ) : (
            <p className="px-2 py-4 text-sm text-muted-foreground">
              No folders yet
            </p>
          )}
        </div>
      </ScrollArea>

      {/* New folder dialog */}
      <NewFolderDialog
        open={newFolderDialogOpen}
        onOpenChange={setNewFolderDialogOpen}
        parentId={newFolderParentId}
        siblingNames={
          newFolderParentId
            ? getSiblingNames(newFolderParentId)
            : rootSiblingNames
        }
        onSubmit={handleCreateFolder}
      />
    </div>
  );
}
