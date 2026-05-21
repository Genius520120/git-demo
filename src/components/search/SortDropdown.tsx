"use client";

import React, { useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { useApp } from "@/stores/AppContext";
import { SORT_OPTIONS, DEFAULT_SORT } from "@/types";
import type { SortOption } from "@/types";

const STORAGE_KEY = "prompt-library-sort-option";

function getStoredSortOption(): SortOption | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      const match = SORT_OPTIONS.find(
        (o) => o.field === parsed.field && o.direction === parsed.direction
      );
      return match ?? null;
    }
  } catch {
    // Ignore parse errors
  }
  return null;
}

function storeSortOption(option: SortOption) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(option));
  } catch {
    // Ignore storage errors
  }
}

export function SortDropdown() {
  const { state, setSortOption } = useApp();
  const [initialized, setInitialized] = useState(false);

  // Load persisted sort option on first render
  React.useEffect(() => {
    if (!initialized) {
      const stored = getStoredSortOption();
      if (stored) {
        setSortOption(stored);
      }
      setInitialized(true);
    }
  }, [initialized, setSortOption]);

  const handleSelect = (option: SortOption) => {
    setSortOption(option);
    storeSortOption(option);
  };

  const currentLabel = state.sortOption.label || DEFAULT_SORT.label;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <ArrowUpDown className="size-3.5" />
          <span className="hidden sm:inline">{currentLabel}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {SORT_OPTIONS.map((option) => (
          <DropdownMenuItem
            key={`${option.field}-${option.direction}`}
            onClick={() => handleSelect(option)}
            className={
              state.sortOption.field === option.field &&
              state.sortOption.direction === option.direction
                ? "bg-accent"
                : ""
            }
          >
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
