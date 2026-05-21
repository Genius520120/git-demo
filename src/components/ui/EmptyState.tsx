"use client";

import React from "react";
import { FileText, Search, FolderOpen, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

type EmptyStateType = "no-prompts" | "no-search-results" | "empty-folder";

interface EmptyStateProps {
  type: EmptyStateType;
  onAction?: () => void;
  searchQuery?: string;
}

const CONFIGS: Record<EmptyStateType, {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
}> = {
  "no-prompts": {
    icon: <FileText className="size-12 text-muted-foreground/50" />,
    title: "No prompts yet",
    description: "Create your first prompt to get started.",
    actionLabel: "Create Prompt",
  },
  "no-search-results": {
    icon: <Search className="size-12 text-muted-foreground/50" />,
    title: "No results found",
    description: "Try adjusting your search or filters.",
  },
  "empty-folder": {
    icon: <FolderOpen className="size-12 text-muted-foreground/50" />,
    title: "This folder is empty",
    description: "Add prompts to this folder or create a subfolder.",
    actionLabel: "Create Prompt",
  },
};

export function EmptyState({ type, onAction, searchQuery }: EmptyStateProps) {
  const config = CONFIGS[type];

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      {config.icon}
      <h2 className="mt-4 text-lg font-semibold">{config.title}</h2>
      <p className="mt-1 text-sm text-muted-foreground max-w-sm">
        {type === "no-search-results" && searchQuery
          ? `No prompts matching "${searchQuery}". Try different keywords.`
          : config.description}
      </p>
      {config.actionLabel && onAction && (
        <Button className="mt-4" onClick={onAction}>
          <Plus className="mr-1 size-4" />
          {config.actionLabel}
        </Button>
      )}
    </div>
  );
}
