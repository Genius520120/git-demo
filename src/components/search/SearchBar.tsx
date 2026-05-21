"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Search, X, Hash } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/stores/AppContext";
import type { Tag } from "@/types";

interface SearchBarProps {
  onSearchRef?: React.RefObject<(q: string) => void>;
  allTags?: Tag[];
}

export function SearchBar({ onSearchRef, allTags = [] }: SearchBarProps) {
  const { state, setSearchQuery, toggleTagFilter, clearTagFilters } = useApp();
  const { searchQuery, tagFilters } = state;
  const inputRef = useRef<HTMLInputElement>(null);
  const [localValue, setLocalValue] = useState(searchQuery);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [tagQuery, setTagQuery] = useState("");

  // Sync external state changes
  useEffect(() => {
    setLocalValue(searchQuery);
  }, [searchQuery]);

  const debouncedSearch = useCallback(
    (value: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        setSearchQuery(value);
      }, 300);
    },
    [setSearchQuery]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalValue(value);

    // Detect # for tag autocomplete
    const hashIndex = value.lastIndexOf("#");
    if (hashIndex >= 0 && hashIndex === value.length - 1) {
      setTagQuery("");
      setShowTagSuggestions(true);
    } else if (hashIndex >= 0) {
      const afterHash = value.slice(hashIndex + 1);
      if (!afterHash.includes(" ")) {
        setTagQuery(afterHash);
        setShowTagSuggestions(true);
      } else {
        setShowTagSuggestions(false);
      }
    } else {
      setShowTagSuggestions(false);
    }

    debouncedSearch(value);
  };

  const handleSelectTag = (tag: Tag) => {
    if (!tagFilters.includes(tag.name)) {
      toggleTagFilter(tag.name);
    }
    // Remove the #tag portion from input
    const hashIndex = localValue.lastIndexOf("#");
    if (hashIndex >= 0) {
      const newValue = localValue.slice(0, hashIndex).trim();
      setLocalValue(newValue);
      setSearchQuery(newValue);
    }
    setShowTagSuggestions(false);
    setTagQuery("");
    inputRef.current?.focus();
  };

  const handleClear = () => {
    setLocalValue("");
    setSearchQuery("");
    setShowTagSuggestions(false);
    inputRef.current?.focus();
  };

  const handleRemoveTagFilter = (tag: string) => {
    toggleTagFilter(tag);
  };

  const handleClearTagFilters = () => {
    clearTagFilters();
  };

  // Expose focus method via ref
  useEffect(() => {
    if (onSearchRef) {
      onSearchRef.current = (q: string) => {
        setLocalValue(q);
        setSearchQuery(q);
        inputRef.current?.focus();
      };
    }
  }, [onSearchRef, setSearchQuery]);

  // Ctrl+K to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape" && document.activeElement === inputRef.current) {
        handleClear();
        inputRef.current?.blur();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  });

  const filteredTags = allTags.filter(
    (tag) =>
      !tagFilters.includes(tag.name) &&
      tag.name.toLowerCase().includes(tagQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-1 flex-1 max-w-md">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="search"
          placeholder="Search prompts... (# for tags, Ctrl+K)"
          className="pl-9 h-9 pr-8"
          value={localValue}
          onChange={handleChange}
          onBlur={() => {
            // Delay to allow click on suggestion
            setTimeout(() => setShowTagSuggestions(false), 200);
          }}
        />
        {localValue && (
          <Button
            variant="ghost"
            size="icon-xs"
            className="absolute right-1.5 top-1/2 -translate-y-1/2"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <X className="size-3.5" />
          </Button>
        )}

        {/* Tag autocomplete dropdown */}
        {showTagSuggestions && filteredTags.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-[200px] overflow-y-auto rounded-md border bg-popover p-1 shadow-md">
            {filteredTags.map((tag) => (
              <button
                key={tag.id}
                className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelectTag(tag);
                }}
              >
                <Hash className="size-3.5 text-muted-foreground" />
                <span
                  className="size-3 rounded-full shrink-0"
                  style={{ backgroundColor: tag.color }}
                />
                <span>{tag.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tag filter chips */}
      {tagFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          {tagFilters.map((tagName) => (
            <Badge
              key={tagName}
              variant="secondary"
              className="gap-1 text-xs cursor-pointer"
              onClick={() => handleRemoveTagFilter(tagName)}
            >
              <Hash className="size-3" />
              {tagName}
              <X className="size-3" />
            </Badge>
          ))}
          <button
            className="text-xs text-muted-foreground hover:text-foreground"
            onClick={handleClearTagFilters}
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
