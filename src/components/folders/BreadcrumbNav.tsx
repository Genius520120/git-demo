"use client";

import React from "react";
import { ChevronRight, Home } from "lucide-react";
import { useApp } from "@/stores/AppContext";
import type { Folder } from "@/types";
import { getFolderPath } from "@/lib/folder-utils";

interface BreadcrumbNavProps {
  folders: Folder[];
}

export function BreadcrumbNav({ folders }: BreadcrumbNavProps) {
  const { state, setSelectedFolder } = useApp();
  const { selectedFolderId } = state;

  const path = React.useMemo(() => {
    if (!selectedFolderId) return [];
    if (
      selectedFolderId === "__all__" ||
      selectedFolderId === "__favorites__" ||
      selectedFolderId === "__trash__" ||
      selectedFolderId === "__uncategorized__"
    ) {
      return [];
    }
    return getFolderPath(folders, selectedFolderId);
  }, [folders, selectedFolderId]);

  if (path.length === 0) return null;

  return (
    <nav className="flex items-center gap-1 px-4 py-2 text-sm border-b overflow-x-auto" aria-label="Breadcrumb">
      <button
        onClick={() => setSelectedFolder("__all__")}
        className="flex items-center text-muted-foreground hover:text-foreground transition-colors shrink-0"
      >
        <Home className="size-3.5" />
      </button>
      {path.map((folder, index) => {
        const isLast = index === path.length - 1;
        return (
          <React.Fragment key={folder.id}>
            <ChevronRight className="size-3.5 text-muted-foreground shrink-0" />
            {isLast ? (
              <span className="font-semibold truncate max-w-[200px]" title={folder.name}>
                {folder.name}
              </span>
            ) : (
              <button
                onClick={() => setSelectedFolder(folder.id)}
                className="text-muted-foreground hover:text-foreground transition-colors truncate max-w-[200px]"
                title={folder.name}
              >
                {folder.name}
              </button>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
