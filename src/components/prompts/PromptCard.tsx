"use client";

import React from "react";
import { Star, Copy, FolderOpen } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Prompt, Tag } from "@/types";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { toastSuccess } from "@/hooks/useToastActions";

interface PromptCardProps {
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

export function PromptCard({
  prompt,
  tags,
  folderName,
  onClick,
  onFavoriteToggle,
  highlightedTitle,
  highlightedContent,
}: PromptCardProps) {
  const { copy } = useCopyToClipboard();

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    copy(prompt.content).then((ok) => {
      if (ok) toastSuccess("Copied to clipboard");
    });
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFavoriteToggle();
  };

  const contentPreview = highlightedContent || prompt.content.slice(0, 150);
  const displayTags = tags.slice(0, 3);
  const extraTagCount = tags.length - 3;

  return (
    <Card
      className="group cursor-pointer transition-shadow hover:shadow-md py-4"
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base line-clamp-1">
            {highlightedTitle || prompt.title}
          </CardTitle>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={handleFavorite}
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
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        <p className="text-sm text-muted-foreground line-clamp-3 whitespace-pre-wrap">
          {contentPreview}
        </p>
        {tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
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
      </CardContent>
      <CardFooter className="pt-0">
        <div className="flex w-full items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            {folderName && (
              <>
                <FolderOpen className="size-3" />
                <span>{folderName}</span>
              </>
            )}
          </div>
          <span>{formatRelativeDate(prompt.updatedAt)}</span>
        </div>
        <div className="ml-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={handleCopy}
            aria-label="Copy prompt"
          >
            <Copy className="size-3" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
