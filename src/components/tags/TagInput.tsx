"use client";

import React, { useState, useRef, useEffect } from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { Tag } from "@/types";

interface TagInputProps {
  availableTags: Tag[];
  selectedTags: Tag[];
  onAddTag: (tag: Tag) => void;
  onRemoveTag: (tagId: string) => void;
  onCreateTag?: (name: string) => void;
  placeholder?: string;
}

const TAG_COLORS = [
  "#6B7280", "#EF4444", "#F59E0B", "#10B981",
  "#3B82F6", "#8B5CF6", "#EC4899", "#14B8A6",
];

function getRandomColor(): string {
  return TAG_COLORS[Math.floor(Math.random() * TAG_COLORS.length)];
}

export function TagInput({
  availableTags,
  selectedTags,
  onAddTag,
  onRemoveTag,
  onCreateTag,
  placeholder = "Add a tag...",
}: TagInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const selectedIds = new Set(selectedTags.map((t) => t.id));

  const suggestions = availableTags.filter(
    (tag) =>
      !selectedIds.has(tag.id) &&
      tag.name.toLowerCase().includes(inputValue.toLowerCase())
  );

  const canCreate =
    onCreateTag &&
    inputValue.trim() &&
    !availableTags.some((t) => t.name.toLowerCase() === inputValue.trim().toLowerCase());

  useEffect(() => {
    setHighlightedIndex(0);
  }, [inputValue]);

  const handleSelect = (tag: Tag) => {
    onAddTag(tag);
    setInputValue("");
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleCreate = () => {
    if (onCreateTag && inputValue.trim()) {
      onCreateTag(inputValue.trim());
      setInputValue("");
      setShowSuggestions(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const totalItems = suggestions.length + (canCreate ? 1 : 0);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % totalItems);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + totalItems) % totalItems);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIndex < suggestions.length) {
        handleSelect(suggestions[highlightedIndex]);
      } else if (canCreate) {
        handleCreate();
      }
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    } else if (e.key === "Backspace" && !inputValue && selectedTags.length > 0) {
      onRemoveTag(selectedTags[selectedTags.length - 1].id);
    }
  };

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-1 rounded-md border bg-background px-2 py-1.5 focus-within:ring-2 focus-within:ring-ring/50 focus-within:border-ring">
        {selectedTags.map((tag) => (
          <Badge
            key={tag.id}
            variant="secondary"
            className="gap-1 pr-0.5"
            style={{ backgroundColor: tag.color + "20", color: tag.color, borderColor: tag.color + "40" }}
          >
            {tag.name}
            <button
              onClick={() => onRemoveTag(tag.id)}
              className="ml-0.5 rounded-full p-0.5 hover:bg-black/10 dark:hover:bg-white/10"
            >
              <X className="size-3" />
            </button>
          </Badge>
        ))}
        <Input
          ref={inputRef}
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          placeholder={selectedTags.length === 0 ? placeholder : ""}
          className="border-0 p-0 shadow-none focus-visible:ring-0 h-5 min-w-[80px] flex-1 text-sm"
        />
      </div>

      {showSuggestions && (suggestions.length > 0 || canCreate) && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowSuggestions(false)}
          />
          <div
            ref={suggestionsRef}
            className="absolute left-0 right-0 top-full z-50 mt-1 max-h-[200px] overflow-y-auto rounded-md border bg-popover p-1 shadow-md"
          >
            {suggestions.map((tag, index) => (
              <button
                key={tag.id}
                className={`flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm ${
                  index === highlightedIndex ? "bg-accent" : ""
                }`}
                onClick={() => handleSelect(tag)}
                onMouseEnter={() => setHighlightedIndex(index)}
              >
                <span
                  className="size-3 rounded-full shrink-0"
                  style={{ backgroundColor: tag.color }}
                />
                <span>{tag.name}</span>
              </button>
            ))}
            {canCreate && (
              <button
                className={`flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm ${
                  highlightedIndex === suggestions.length ? "bg-accent" : ""
                }`}
                onClick={handleCreate}
                onMouseEnter={() => setHighlightedIndex(suggestions.length)}
              >
                <span className="text-muted-foreground">Create &ldquo;{inputValue.trim()}&rdquo;</span>
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export { getRandomColor, TAG_COLORS };
