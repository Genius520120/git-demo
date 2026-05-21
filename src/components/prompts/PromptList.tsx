"use client";

import React from "react";
import { LayoutList, LayoutGrid, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/stores/AppContext";
import { PromptCard } from "./PromptCard";
import { PromptListItem } from "./PromptListItem";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Prompt, Tag, Folder } from "@/types";

interface PromptListProps {
  prompts: Prompt[];
  tagsMap: Record<string, Tag[]>;
  folders: Folder[];
  searchQuery?: string;
  selectedFolderId?: string | null;
  onSelectPrompt: (id: string) => void;
  onFavoriteToggle: (id: string) => void;
  onNewPrompt?: () => void;
}

// Highlight matching text with <mark> tags
function highlightText(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escapedQuery})`, "gi");
  const parts = text.split(regex);

  if (parts.length <= 1) return text;

  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-yellow-200 dark:bg-yellow-800 rounded-sm px-0.5">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

// Get context around a match
function getMatchContext(text: string, query: string, contextLength: number = 60): string {
  if (!query.trim()) return text.slice(0, 100);

  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const matchIndex = lowerText.indexOf(lowerQuery);

  if (matchIndex === -1) return text.slice(0, 100);

  const start = Math.max(0, matchIndex - contextLength);
  const end = Math.min(text.length, matchIndex + query.length + contextLength);

  let snippet = text.slice(start, end);
  if (start > 0) snippet = "..." + snippet;
  if (end < text.length) snippet = snippet + "...";

  return snippet;
}

export function PromptList({
  prompts,
  tagsMap,
  folders,
  searchQuery = "",
  selectedFolderId,
  onSelectPrompt,
  onFavoriteToggle,
  onNewPrompt,
}: PromptListProps) {
  const { state, setViewMode } = useApp();
  const { viewMode } = state;

  const folderMap = React.useMemo(() => {
    const map: Record<string, string> = {};
    for (const folder of folders) {
      map[folder.id] = folder.name;
    }
    return map;
  }, [folders]);

  if (prompts.length === 0) {
    // Determine which empty state to show
    if (searchQuery.trim()) {
      return <EmptyState type="no-search-results" searchQuery={searchQuery} />;
    }
    if (selectedFolderId && selectedFolderId !== "__all__" && selectedFolderId !== "__favorites__" && selectedFolderId !== "__trash__") {
      return <EmptyState type="empty-folder" onAction={onNewPrompt} />;
    }
    return <EmptyState type="no-prompts" onAction={onNewPrompt} />;
  }

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="flex flex-col">
      {/* View toggle */}
      <div className="flex items-center justify-between border-b px-4 py-2">
        <span className="text-sm text-muted-foreground">
          {prompts.length} prompt{prompts.length !== 1 ? "s" : ""}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant={viewMode === "list" ? "secondary" : "ghost"}
            size="icon-sm"
            onClick={() => setViewMode("list")}
            aria-label="List view"
          >
            <LayoutList className="size-4" />
          </Button>
          <Button
            variant={viewMode === "grid" ? "secondary" : "ghost"}
            size="icon-sm"
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
          >
            <LayoutGrid className="size-4" />
          </Button>
        </div>
      </div>

      {/* Prompt display */}
      {viewMode === "list" ? (
        <div className="divide-y">
          {prompts.map((prompt) => (
            <PromptListItem
              key={prompt.id}
              prompt={prompt}
              tags={tagsMap[prompt.id] || []}
              folderName={prompt.folderId ? folderMap[prompt.folderId] : undefined}
              onClick={() => onSelectPrompt(prompt.id)}
              onFavoriteToggle={() => onFavoriteToggle(prompt.id)}
              highlightedTitle={isSearching ? highlightText(prompt.title, searchQuery) : undefined}
              highlightedContent={isSearching ? highlightText(getMatchContext(prompt.content, searchQuery), searchQuery) : undefined}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
          {prompts.map((prompt) => (
            <PromptCard
              key={prompt.id}
              prompt={prompt}
              tags={tagsMap[prompt.id] || []}
              folderName={prompt.folderId ? folderMap[prompt.folderId] : undefined}
              onClick={() => onSelectPrompt(prompt.id)}
              onFavoriteToggle={() => onFavoriteToggle(prompt.id)}
              highlightedTitle={isSearching ? highlightText(prompt.title, searchQuery) : undefined}
              highlightedContent={isSearching ? highlightText(getMatchContext(prompt.content, searchQuery), searchQuery) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
