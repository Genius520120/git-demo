"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Clock, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Prompt, Tag } from "@/types";
import { getRecentPromptIds, getFrequentPromptIds } from "@/lib/data";

interface QuickAccessProps {
  prompts: Prompt[];
  tagsMap: Record<string, Tag[]>;
  onSelectPrompt: (id: string) => void;
  onFavoriteToggle: (id: string) => void;
}

export function QuickAccess({
  prompts,
  tagsMap,
  onSelectPrompt,
  onFavoriteToggle,
}: QuickAccessProps) {
  const [activeTab, setActiveTab] = useState<"recent" | "frequent">("recent");
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [frequentIds, setFrequentIds] = useState<string[]>([]);

  useEffect(() => {
    getRecentPromptIds(10).then(setRecentIds);
    getFrequentPromptIds(10).then(setFrequentIds);
  }, [prompts]);

  const displayedIds = activeTab === "recent" ? recentIds : frequentIds;
  const displayedPrompts = displayedIds
    .map((id) => prompts.find((p) => p.id === id))
    .filter(Boolean) as Prompt[];

  if (displayedPrompts.length === 0) return null;

  return (
    <div className="border-b">
      <div className="flex items-center gap-2 px-4 py-2">
        <Button
          variant={activeTab === "recent" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("recent")}
          className="gap-1.5"
        >
          <Clock className="size-3.5" />
          Recent
        </Button>
        <Button
          variant={activeTab === "frequent" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("frequent")}
          className="gap-1.5"
        >
          <TrendingUp className="size-3.5" />
          Frequent
        </Button>
      </div>
      <div className="flex gap-2 overflow-x-auto px-4 pb-3">
        {displayedPrompts.map((prompt) => {
          const tags = tagsMap[prompt.id] || [];
          return (
            <button
              key={prompt.id}
              onClick={() => onSelectPrompt(prompt.id)}
              className="flex shrink-0 flex-col gap-1 rounded-lg border bg-card p-3 text-left transition-shadow hover:shadow-md w-[180px]"
            >
              <span className="text-sm font-medium truncate">{prompt.title}</span>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {prompt.content.slice(0, 80)}
              </p>
              {tags.length > 0 && (
                <div className="flex gap-1 mt-1">
                  {tags.slice(0, 2).map((tag) => (
                    <Badge key={tag.id} variant="secondary" className="text-[10px] px-1 py-0">
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
