"use client";

import React, { useState, useEffect } from "react";
import { Save, X, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import type { Prompt, Tag, Folder } from "@/types";
import { toastSuccess, toastError } from "@/hooks/useToastActions";

interface PromptEditFormProps {
  prompt: Prompt;
  currentTags: Tag[];
  folders: Folder[];
  onSave: (data: {
    title: string;
    content: string;
    folderId: string | null;
    tagNames: string[];
  }) => Promise<void>;
  onCancel: () => void;
}

export function PromptEditForm({
  prompt,
  currentTags,
  folders,
  onSave,
  onCancel,
}: PromptEditFormProps) {
  const [title, setTitle] = useState(prompt.title);
  const [content, setContent] = useState(prompt.content);
  const [folderId, setFolderId] = useState<string | null>(prompt.folderId);
  const [tagInput, setTagInput] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>(
    currentTags.map((t) => t.name)
  );
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});
  const [saving, setSaving] = useState(false);

  const hasChanges =
    title !== prompt.title ||
    content !== prompt.content ||
    folderId !== prompt.folderId ||
    JSON.stringify(selectedTags) !==
      JSON.stringify(currentTags.map((t) => t.name));

  // Ctrl+S handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        if (hasChanges && !saving) {
          handleSave();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  });

  const validate = () => {
    const newErrors: { title?: string; content?: string } = {};
    if (!title.trim()) newErrors.title = "Title is required";
    else if (title.length > 100) newErrors.title = "Title must be 100 characters or less";
    if (!content.trim()) newErrors.content = "Content is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !selectedTags.includes(trimmed)) {
      setSelectedTags((prev) => [...prev, trimmed]);
      setTagInput("");
    }
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleRemoveTag = (tag: string) => {
    setSelectedTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        content: content.trim(),
        folderId,
        tagNames: selectedTags,
      });
      toastSuccess("Prompt saved successfully");
    } catch (err) {
      toastError("Failed to save prompt");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 border-b px-4 py-2">
        <h2 className="text-sm font-semibold">Edit Prompt</h2>
        {hasChanges && (
          <Badge variant="outline" className="text-xs">
            Unsaved changes
          </Badge>
        )}
        <div className="flex-1" />
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <X className="mr-1 size-4" />
          Cancel
        </Button>
        <Button size="sm" onClick={handleSave} disabled={saving || !hasChanges}>
          <Save className="mr-1 size-4" />
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>

      {/* Form */}
      <div className="flex-1 overflow-auto p-6">
        <div className="mx-auto max-w-2xl space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Title <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="Enter prompt title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
            />
            <div className="mt-1 flex justify-between text-xs">
              {errors.title ? (
                <span className="text-destructive">{errors.title}</span>
              ) : (
                <span />
              )}
              <span className="text-muted-foreground">{title.length}/100</span>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Content <span className="text-destructive">*</span>
            </label>
            <Textarea
              placeholder="Enter prompt content..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[240px]"
            />
            {errors.content && (
              <span className="mt-1 text-xs text-destructive">{errors.content}</span>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Folder</label>
            <select
              className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
              value={folderId ?? ""}
              onChange={(e) => setFolderId(e.target.value || null)}
            >
              <option value="">No folder</option>
              {folders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Tags</label>
            <div className="flex gap-2">
              <Input
                placeholder="Add a tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleAddTag}
                aria-label="Add tag"
              >
                <Plus className="size-4" />
              </Button>
            </div>
            {selectedTags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {selectedTags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-0.5 rounded-full hover:bg-accent"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
