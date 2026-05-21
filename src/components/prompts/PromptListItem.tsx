"use client";

import React from "react";
import { Star, FolderOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Prompt, Tag } from "@/types";

interface PromptListItemProps {
  prompt: Prompt;
  tags: Tag[];
  folderName?: string;
  onClick: () => void;
  onFavoriteToggle: () => void;
  highlightedTitle?: React.ReactNode;
  highlightedContent?: React.ReactNode;
}

function formatRelativeDate(date: Date): string {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return d.toLocaleDateString();
}

export function PromptListItem({
  prompt,
  tags,
  folderName,
  onClick,
  onFavoriteToggle,
  highlightedTitle,
  highlightedContent,
}: PromptListItemProps) {
  const contentPreview = highlightedContent || prompt.content.slice(0, 100);
  const displayTags = tags.slice(0, 3);
  const extraTagCount = tags.length - 3;

  return (
    <div
      className="flex cursor-pointer items-center gap-4 border-b px-4 py-3 transition-colors hover:bg-accent/50"
      onClick={onClick}
    >
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={(e) => {
          e.stopPropagation();
          onFavoriteToggle();
        }}
        aria-label={prompt.isFavorite ? "Remove from favorites" : "Add to favorites"}
      >
        <Star
          className={`size-4 ${
            prompt.isFavorite
              ? "fill-yellow-400 text-yellow-400"
              : "text-muted-foreground"
          }`}
        />
      </Button>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold truncate">{highlightedTitle || prompt.title}</span>
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground truncate">
          {contentPreview}
        </p>
      </div>

      {folderName && (
        <div className="hidden items-center gap-1 text-sm text-muted-foreground sm:flex">
          <FolderOpen className="size-3.5" />
          <span className="truncate max-w-[120px]">{folderName}</span>
        </div>
      )}

      {tags.length > 0 && (
        <div className="hidden flex-wrap gap-1 md:flex">
          {displayTags.map((tag) => (
            <Badge key={tag.id} variant="secondary" className="text-xs">
              {tag.name}
            </Badge>
          ))}
          {extraTagCount > 0 && (
            <Badge variant="outline" className="text-xs">
              +{extraTagCount} more
            </Badge>
          )}
        </div>
      )}

      <span className="shrink-0 text-xs text-muted-foreground">
        {formatRelativeDate(prompt.updatedAt)}
      </span>
    </div>
  );
}
