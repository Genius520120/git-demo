"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Plus,
  Pencil,
  Trash2,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import type { FolderTree } from "@/types";

interface FolderItemProps {
  folder: FolderTree;
  depth: number;
  isExpanded: boolean;
  isSelected: boolean;
  promptCount: number;
  hasChildren: boolean;
  siblingNames?: string[];
  onToggleExpand: () => void;
  onSelect: () => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string, option: "move-to-parent" | "delete-prompts") => void;
  onAddSubfolder: (parentId: string) => void;
  children?: React.ReactNode;
}

export function FolderItem({
  folder,
  depth,
  isExpanded,
  isSelected,
  promptCount,
  hasChildren,
  siblingNames = [],
  onToggleExpand,
  onSelect,
  onRename,
  onDelete,
  onAddSubfolder,
  children,
}: FolderItemProps) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(folder.name);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isRenaming && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isRenaming]);

  const handleDoubleClick = () => {
    setRenameValue(folder.name);
    setIsRenaming(true);
  };

  const handleRenameSubmit = () => {
    const trimmed = renameValue.trim();
    if (trimmed && trimmed !== folder.name) {
      const isDuplicate = siblingNames.some(
        (n) => n.toLowerCase() === trimmed.toLowerCase() && n.toLowerCase() !== folder.name.toLowerCase()
      );
      if (!isDuplicate) {
        onRename(folder.id, trimmed);
      }
    }
    setIsRenaming(false);
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleRenameSubmit();
    } else if (e.key === "Escape") {
      setIsRenaming(false);
      setRenameValue(folder.name);
    }
  };

  const handleDeleteConfirm = (option: "move-to-parent" | "delete-prompts") => {
    onDelete(folder.id, option);
    setDeleteDialogOpen(false);
  };

  const paddingLeft = 8 + depth * 16;

  return (
    <div>
      <div
        className={`
          group flex items-center gap-1 rounded-md px-1 py-1 text-sm
          transition-colors hover:bg-sidebar-accent
          ${isSelected ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground"}
        `}
        style={{ paddingLeft }}
      >
        {/* Expand/collapse chevron */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpand();
          }}
          className="flex size-5 shrink-0 items-center justify-center rounded hover:bg-sidebar-accent-foreground/10"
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

        {/* Folder icon + name */}
        <button
          onClick={onSelect}
          onDoubleClick={handleDoubleClick}
          className="flex flex-1 items-center gap-2 overflow-hidden"
        >
          {isExpanded && hasChildren ? (
            <FolderOpen className="size-4 shrink-0" style={{ color: folder.color }} />
          ) : (
            <Folder className="size-4 shrink-0" style={{ color: folder.color }} />
          )}
          {isRenaming ? (
            <input
              ref={inputRef}
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={handleRenameKeyDown}
              onBlur={handleRenameSubmit}
              className="h-5 flex-1 rounded border bg-background px-1 text-sm outline-none focus:ring-1 focus:ring-ring"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span className="truncate">{folder.name}</span>
          )}
        </button>

        {/* Prompt count badge */}
        {promptCount > 0 && (
          <Badge variant="secondary" className="shrink-0 text-[10px] px-1.5 py-0">
            {promptCount}
          </Badge>
        )}

        {/* Context menu trigger */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-xs"
              className="opacity-0 group-hover:opacity-100 shrink-0"
              aria-label="Folder options"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="size-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => onAddSubfolder(folder.id)}>
              <Plus className="size-4 mr-2" />
              New Subfolder
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => { setRenameValue(folder.name); setIsRenaming(true); }}>
              <Pencil className="size-4 mr-2" />
              Rename
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 className="size-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Folder</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &ldquo;{folder.name}&rdquo;?
              {promptCount > 0 && " This folder contains prompts."}
            </DialogDescription>
          </DialogHeader>
          {promptCount > 0 ? (
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                onClick={() => handleDeleteConfirm("move-to-parent")}
              >
                Move prompts to parent folder
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleDeleteConfirm("delete-prompts")}
              >
                Delete prompts too
              </Button>
            </div>
          ) : (
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleDeleteConfirm("delete-prompts")}
              >
                Delete
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* Children */}
      {isExpanded && hasChildren && children}
    </div>
  );
}
