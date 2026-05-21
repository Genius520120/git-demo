"use client";

import React, { useState, useMemo } from "react";
import { Pencil, Trash2, Tag, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import type { Tag as TagType, PromptTag } from "@/types";
import { TAG_COLORS } from "./TagInput";

interface TagManagerProps {
  tags: TagType[];
  promptTags: PromptTag[];
  onRenameTag: (id: string, name: string) => Promise<void>;
  onDeleteTag: (id: string) => Promise<void>;
  onChangeColor: (id: string, color: string) => Promise<void>;
  onMergeTags: (sourceId: string, targetId: string) => Promise<void>;
}

export function TagManager({
  tags,
  promptTags,
  onRenameTag,
  onDeleteTag,
  onChangeColor,
  onMergeTags,
}: TagManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [colorPickerId, setColorPickerId] = useState<string | null>(null);

  const tagUsageCount = useMemo(() => {
    const countMap = new Map<string, number>();
    for (const pt of promptTags) {
      countMap.set(pt.tagId, (countMap.get(pt.tagId) || 0) + 1);
    }
    return countMap;
  }, [promptTags]);

  const handleStartRename = (tag: TagType) => {
    setEditingId(tag.id);
    setEditName(tag.name);
  };

  const handleSaveRename = async () => {
    if (editingId && editName.trim()) {
      await onRenameTag(editingId, editName.trim());
      setEditingId(null);
      setEditName("");
    }
  };

  const handleCancelRename = () => {
    setEditingId(null);
    setEditName("");
  };

  return (
    <ScrollArea className="h-[400px]">
      <div className="space-y-1 p-1">
        {tags.length === 0 ? (
          <div className="flex flex-col items-center py-8 text-center">
            <Tag className="size-8 text-muted-foreground/50" />
            <p className="mt-2 text-sm text-muted-foreground">No tags yet</p>
          </div>
        ) : (
          tags.map((tag) => (
            <div key={tag.id}>
              <div className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent/50">
                <button
                  onClick={() =>
                    setColorPickerId(colorPickerId === tag.id ? null : tag.id)
                  }
                  className="shrink-0"
                >
                  <span
                    className="inline-block size-4 rounded-full border border-border"
                    style={{ backgroundColor: tag.color }}
                  />
                </button>

                {editingId === tag.id ? (
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveRename();
                      if (e.key === "Escape") handleCancelRename();
                    }}
                    onBlur={handleSaveRename}
                    className="h-6 text-sm"
                    autoFocus
                  />
                ) : (
                  <span className="flex-1 text-sm truncate">{tag.name}</span>
                )}

                <Badge variant="secondary" className="text-xs shrink-0">
                  {tagUsageCount.get(tag.id) || 0}
                </Badge>

                <div className="flex shrink-0 gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => handleStartRename(tag)}
                    aria-label="Rename tag"
                  >
                    <Pencil className="size-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => onDeleteTag(tag.id)}
                    aria-label="Delete tag"
                  >
                    <Trash2 className="size-3" />
                  </Button>
                </div>
              </div>

              {colorPickerId === tag.id && (
                <div className="flex items-center gap-1.5 px-2 py-1.5 ml-6">
                  <Palette className="size-3.5 text-muted-foreground shrink-0" />
                  {TAG_COLORS.map((color) => (
                    <button
                      key={color}
                      className={`size-5 rounded-full border-2 transition-transform hover:scale-110 ${
                        tag.color === color ? "border-foreground" : "border-transparent"
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => {
                        onChangeColor(tag.id, color);
                        setColorPickerId(null);
                      }}
                    />
                  ))}
                </div>
              )}

              <Separator className="my-0.5" />
            </div>
          ))
        )}
      </div>
    </ScrollArea>
  );
}
