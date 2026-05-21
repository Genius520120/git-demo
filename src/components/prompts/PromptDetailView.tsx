"use client";

import React, { useState, useEffect } from "react";
import { ArrowLeft, Edit, Copy, Trash2, Star, Share2, FolderOpen, Calendar, Type, FolderSymlink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { Prompt, Tag, Folder } from "@/types";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { toastSuccess, toastError } from "@/hooks/useToastActions";

interface PromptDetailViewProps {
  prompt: Prompt;
  tags: Tag[];
  folders: Folder[];
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onFavoriteToggle: () => void;
  onMoveToFolder?: () => void;
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderSimpleMarkdown(text: string): React.ReactNode {
  // Simple markdown: bold, italic, code blocks, inline code, headers, lists
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeBlockContent: string[] = [];
  let codeBlockIndex = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith("```")) {
      if (inCodeBlock) {
        elements.push(
          <pre
            key={`code-${codeBlockIndex++}`}
            className="my-2 overflow-x-auto rounded-md bg-muted p-3 text-sm"
          >
            <code>{codeBlockContent.join("\n")}</code>
          </pre>
        );
        codeBlockContent = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockContent.push(line);
      continue;
    }

    // Headers
    if (line.startsWith("### ")) {
      elements.push(
        <h3 key={i} className="mt-4 mb-2 text-base font-semibold">
          {line.slice(4)}
        </h3>
      );
      continue;
    }
    if (line.startsWith("## ")) {
      elements.push(
        <h2 key={i} className="mt-4 mb-2 text-lg font-semibold">
          {line.slice(3)}
        </h2>
      );
      continue;
    }
    if (line.startsWith("# ")) {
      elements.push(
        <h1 key={i} className="mt-4 mb-2 text-xl font-bold">
          {line.slice(2)}
        </h1>
      );
      continue;
    }

    // Unordered list items
    if (line.match(/^[-*]\s/)) {
      elements.push(
        <li key={i} className="ml-4 list-disc">
          {renderInlineMarkdown(line.slice(2))}
        </li>
      );
      continue;
    }

    // Ordered list items
    if (line.match(/^\d+\.\s/)) {
      const match = line.match(/^(\d+\.)\s(.*)$/);
      if (match) {
        elements.push(
          <li key={i} className="ml-4 list-decimal">
            {renderInlineMarkdown(match[2])}
          </li>
        );
      }
      continue;
    }

    // Empty line
    if (line.trim() === "") {
      elements.push(<br key={i} />);
      continue;
    }

    // Regular paragraph
    elements.push(
      <p key={i} className="my-1">
        {renderInlineMarkdown(line)}
      </p>
    );
  }

  return <div>{elements}</div>;
}

function renderInlineMarkdown(text: string): React.ReactNode {
  // Process inline code, bold, italic
  const parts: React.ReactNode[] = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIndex = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={partIndex++}>{text.slice(lastIndex, match.index)}</span>);
    }
    const content = match[0];
    if (content.startsWith("`") && content.endsWith("`")) {
      parts.push(
        <code
          key={partIndex++}
          className="rounded bg-muted px-1.5 py-0.5 text-sm font-mono"
        >
          {content.slice(1, -1)}
        </code>
      );
    } else if (content.startsWith("**") && content.endsWith("**")) {
      parts.push(<strong key={partIndex++}>{content.slice(2, -2)}</strong>);
    } else if (content.startsWith("*") && content.endsWith("*")) {
      parts.push(<em key={partIndex++}>{content.slice(1, -1)}</em>);
    }
    lastIndex = match.index + content.length;
  }

  if (lastIndex < text.length) {
    parts.push(<span key={partIndex++}>{text.slice(lastIndex)}</span>);
  }

  return parts.length > 0 ? <>{parts}</> : text;
}

export function PromptDetailView({
  prompt,
  tags,
  folders,
  onBack,
  onEdit,
  onDelete,
  onFavoriteToggle,
  onMoveToFolder,
}: PromptDetailViewProps) {
  const { copy } = useCopyToClipboard();

  const folderPath = React.useMemo(() => {
    if (!prompt.folderId) return null;
    const folder = folders.find((f) => f.id === prompt.folderId);
    return folder?.name ?? null;
  }, [prompt.folderId, folders]);

  const wordCount = prompt.content.trim().split(/\s+/).filter(Boolean).length;
  const charCount = prompt.content.length;

  const handleCopy = () => {
    copy(prompt.content).then((ok) => {
      if (ok) toastSuccess("Copied to clipboard");
      else toastError("Failed to copy");
    });
  };

  return (
    <div className="flex h-full flex-col">
      {/* Action bar */}
      <div className="flex items-center gap-2 border-b px-4 py-2">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="mr-1 size-4" />
          Back
        </Button>
        <div className="flex-1" />
        <Button variant="ghost" size="icon-sm" onClick={onEdit} aria-label="Edit prompt">
          <Edit className="size-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={handleCopy} aria-label="Copy prompt">
          <Copy className="size-4" />
        </Button>
        {onMoveToFolder && (
          <Button variant="ghost" size="icon-sm" onClick={onMoveToFolder} aria-label="Move to folder">
            <FolderSymlink className="size-4" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onFavoriteToggle}
          aria-label={prompt.isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Star
            className={`size-4 ${
              prompt.isFavorite ? "fill-yellow-400 text-yellow-400" : ""
            }`}
          />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Share prompt" disabled>
          <Share2 className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onDelete}
          aria-label="Delete prompt"
        >
          <Trash2 className="size-4 text-destructive" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <h1 className="text-2xl font-bold">{prompt.title}</h1>

        {/* Metadata */}
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {folderPath && (
            <div className="flex items-center gap-1">
              <FolderOpen className="size-3.5" />
              <span>{folderPath}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Calendar className="size-3.5" />
            <span>Created {formatDate(prompt.createdAt)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="size-3.5" />
            <span>Modified {formatDate(prompt.updatedAt)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Type className="size-3.5" />
            <span>{wordCount} words · {charCount} chars</span>
          </div>
        </div>

        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {tags.map((tag) => (
              <Badge key={tag.id} variant="secondary">
                {tag.name}
              </Badge>
            ))}
          </div>
        )}

        <Separator className="my-4" />

        {/* Prompt content with simple markdown rendering */}
        <div className="prose prose-sm dark:prose-invert max-w-none">
          {renderSimpleMarkdown(prompt.content)}
        </div>
      </div>
    </div>
  );
}
