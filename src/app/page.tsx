"use client";

import { AppProvider, useApp } from "@/stores/AppContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { FolderSidebar } from "@/components/folders/FolderSidebar";
import { BreadcrumbNav } from "@/components/folders/BreadcrumbNav";
import { PromptList } from "@/components/prompts/PromptList";
import { PromptDetailView } from "@/components/prompts/PromptDetailView";
import { PromptCreateForm } from "@/components/prompts/PromptCreateForm";
import { PromptEditForm } from "@/components/prompts/PromptEditForm";
import { DeleteConfirmDialog } from "@/components/prompts/DeleteConfirmDialog";
import { MoveToFolderDialog } from "@/components/prompts/MoveToFolderDialog";
import { QuickAccess } from "@/components/prompts/QuickAccess";
import { PromptListSkeleton, PromptDetailSkeleton } from "@/components/ui/LoadingSkeleton";
import { SortDropdown } from "@/components/search/SortDropdown";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useEffect, useState, useCallback, useMemo } from "react";
import type { Folder, Prompt, Tag, SortOption } from "@/types";
import {
  getAllFolders,
  getAllPrompts,
  getAllTags,
  getTagsForPrompt,
  createPrompt,
  updatePrompt,
  deletePrompt,
  createTag,
  addTagToPrompt,
  removeTagFromPrompt,
  searchPrompts,
  getPromptsByFolder,
  getFavoritePrompts,
  recordUsage,
} from "@/lib/data";
import { toastSuccess, toastError } from "@/hooks/useToastActions";

export default function Home() {
  return (
    <AppProvider>
      <HomeContent />
    </AppProvider>
  );
}

function HomeContent() {
  const { state, setSelectedPrompt, setIsCreating, setIsEditing } = useApp();
  const { selectedFolderId, selectedPromptId, isCreating, isEditing, searchQuery, sortOption, tagFilters } = state;

  const [folders, setFolders] = useState<Folder[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [tagsMap, setTagsMap] = useState<Record<string, Tag[]>>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [promptToDelete, setPromptToDelete] = useState<Prompt | null>(null);
  const [moveDialogOpen, setMoveDialogOpen] = useState(false);
  const [promptToMove, setPromptToMove] = useState<Prompt | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from IndexedDB
  const loadData = useCallback(async () => {
    const [f, p, t] = await Promise.all([
      getAllFolders(),
      getAllPrompts(),
      getAllTags(),
    ]);
    setFolders(f);
    setPrompts(p);
    setAllTags(t);

    // Build tags map
    const map: Record<string, Tag[]> = {};
    for (const prompt of p) {
      map[prompt.id] = await getTagsForPrompt(prompt.id);
    }
    setTagsMap(map);
  }, []);

  useEffect(() => {
    loadData().finally(() => setIsLoading(false));
  }, [loadData]);

  // Filter prompts based on selected folder, search query, and tag filters
  const filteredPrompts = useMemo(() => {
    let result = prompts;

    // Filter by folder
    if (selectedFolderId === "__favorites__") {
      result = result.filter((p) => p.isFavorite);
    } else if (selectedFolderId === "__uncategorized__") {
      result = result.filter((p) => !p.folderId);
    } else if (selectedFolderId && selectedFolderId !== "__all__" && selectedFolderId !== "__trash__") {
      result = result.filter((p) => p.folderId === selectedFolderId);
    }

    // Filter by tag filters (AND logic)
    if (tagFilters.length > 0) {
      result = result.filter((prompt) => {
        const promptTags = tagsMap[prompt.id] || [];
        const promptTagNames = promptTags.map((t) => t.name);
        return tagFilters.every((filterTag) => promptTagNames.includes(filterTag));
      });
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q)
      );
    }

    // Sort
    result = [...result].sort((a, b) => {
      const { field, direction } = sortOption;
      let comparison = 0;

      switch (field) {
        case "name":
          comparison = a.title.localeCompare(b.title);
          break;
        case "createdAt":
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case "updatedAt":
          comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
        case "relevance":
          // Relevance: favorites first, then by updatedAt
          if (a.isFavorite !== b.isFavorite) {
            comparison = a.isFavorite ? -1 : 1;
          } else {
            comparison = new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
          }
          break;
      }

      return direction === "desc" ? -comparison : comparison;
    });

    return result;
  }, [prompts, selectedFolderId, searchQuery, sortOption, tagFilters, tagsMap]);

  // Get selected prompt
  const selectedPrompt = useMemo(() => {
    if (!selectedPromptId) return null;
    return prompts.find((p) => p.id === selectedPromptId) ?? null;
  }, [prompts, selectedPromptId]);

  // Handle prompt selection
  const handleSelectPrompt = useCallback(
    async (id: string) => {
      setSelectedPrompt(id);
      // Record usage
      try {
        await recordUsage(id, "view");
      } catch {
        // Ignore usage recording errors
      }
    },
    [setSelectedPrompt]
  );

  // Handle favorite toggle
  const handleFavoriteToggle = useCallback(
    async (id: string) => {
      const prompt = prompts.find((p) => p.id === id);
      if (!prompt) return;
      const updated = await updatePrompt(id, { isFavorite: !prompt.isFavorite });
      if (updated) {
        setPrompts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      }
    },
    [prompts]
  );

  // Handle prompt creation
  const handleCreatePrompt = useCallback(
    async (data: {
      title: string;
      content: string;
      folderId: string | null;
      tagNames: string[];
    }) => {
      const newPrompt = await createPrompt({
        title: data.title,
        content: data.content,
        folderId: data.folderId,
      });

      // Handle tags
      for (const tagName of data.tagNames) {
        let tag = allTags.find((t) => t.name === tagName);
        if (!tag) {
          tag = await createTag({ name: tagName, color: "#6B7280" });
        }
        await addTagToPrompt(newPrompt.id, tag.id);
      }

      await loadData();
      setSelectedPrompt(newPrompt.id);
      setIsCreating(false);
    },
    [allTags, loadData, setSelectedPrompt, setIsCreating]
  );

  // Handle prompt update
  const handleSavePrompt = useCallback(
    async (data: {
      title: string;
      content: string;
      folderId: string | null;
      tagNames: string[];
    }) => {
      if (!selectedPromptId) return;

      const updated = await updatePrompt(selectedPromptId, {
        title: data.title,
        content: data.content,
        folderId: data.folderId,
      });

      if (updated) {
        // Update tags: remove old, add new
        const currentPromptTags = tagsMap[selectedPromptId] || [];
        for (const tag of currentPromptTags) {
          await removeTagFromPrompt(selectedPromptId, tag.id);
        }

        for (const tagName of data.tagNames) {
          let tag = allTags.find((t) => t.name === tagName);
          if (!tag) {
            tag = await createTag({ name: tagName, color: "#6B7280" });
          }
          await addTagToPrompt(selectedPromptId, tag.id);
        }

        await loadData();
        setIsEditing(false);
      }
    },
    [selectedPromptId, tagsMap, allTags, loadData, setIsEditing]
  );

  // Handle prompt deletion
  const handleDeletePrompt = useCallback(async () => {
    if (!promptToDelete) return;
    const success = await deletePrompt(promptToDelete.id);
    if (success) {
      toastSuccess("Prompt deleted");
      setSelectedPrompt(null);
      setPromptToDelete(null);
      await loadData();
    } else {
      toastError("Failed to delete prompt");
    }
  }, [promptToDelete, setSelectedPrompt, loadData]);

  // Handle move prompt to folder
  const handleMoveToFolder = useCallback(
    async (targetFolderId: string | null) => {
      if (!promptToMove) return;
      const updated = await updatePrompt(promptToMove.id, { folderId: targetFolderId });
      if (updated) {
        toastSuccess("Prompt moved");
        await loadData();
      } else {
        toastError("Failed to move prompt");
      }
      setPromptToMove(null);
    },
    [promptToMove, loadData]
  );

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onNewPrompt: () => setIsCreating(true),
    onCloseModal: () => {
      if (isCreating) setIsCreating(false);
      else if (isEditing) setIsEditing(false);
      else if (selectedPromptId) setSelectedPrompt(null);
    },
    onSave: () => {
      if (isEditing && selectedPromptId) {
        // Save is handled within PromptEditForm via Ctrl+S
      }
    },
    onToggleFavorite: () => {
      if (selectedPromptId) handleFavoriteToggle(selectedPromptId);
    },
  });

  // Determine what to show in main content
  const renderContent = () => {
    if (isLoading) {
      if (selectedPromptId) return <PromptDetailSkeleton />;
      return <PromptListSkeleton />;
    }

    if (isEditing && selectedPrompt) {
      return (
        <PromptEditForm
          prompt={selectedPrompt}
          currentTags={tagsMap[selectedPrompt.id] || []}
          folders={folders}
          onSave={handleSavePrompt}
          onCancel={() => setIsEditing(false)}
        />
      );
    }

    if (selectedPrompt) {
      return (
        <PromptDetailView
          prompt={selectedPrompt}
          tags={tagsMap[selectedPrompt.id] || []}
          folders={folders}
          onBack={() => setSelectedPrompt(null)}
          onEdit={() => setIsEditing(true)}
          onDelete={() => {
            setPromptToDelete(selectedPrompt);
            setDeleteDialogOpen(true);
          }}
          onFavoriteToggle={() => handleFavoriteToggle(selectedPrompt.id)}
          onMoveToFolder={() => {
            setPromptToMove(selectedPrompt);
            setMoveDialogOpen(true);
          }}
        />
      );
    }

    return (
      <>
        {/* Quick Access section on home view */}
        {(!selectedFolderId || selectedFolderId === "__all__") && !searchQuery && tagFilters.length === 0 && (
          <QuickAccess
            prompts={prompts}
            tagsMap={tagsMap}
            onSelectPrompt={handleSelectPrompt}
            onFavoriteToggle={handleFavoriteToggle}
          />
        )}

        <PromptList
          prompts={filteredPrompts}
          tagsMap={tagsMap}
          folders={folders}
          searchQuery={searchQuery}
          selectedFolderId={selectedFolderId}
          onSelectPrompt={handleSelectPrompt}
          onFavoriteToggle={handleFavoriteToggle}
          onNewPrompt={() => setIsCreating(true)}
        />
      </>
    );
  };

  return (
    <>
      <AppLayout
        sidebar={
          <FolderSidebar
            folders={folders}
            prompts={prompts}
            onDataChange={loadData}
          />
        }
        onNewPrompt={() => setIsCreating(true)}
        allTags={allTags}
      >
        {/* Breadcrumb nav */}
        <BreadcrumbNav folders={folders} />

        {/* Toolbar with sort */}
        {!selectedPrompt && !isEditing && (
          <div className="flex items-center justify-between border-b px-4 py-1.5">
            <div />
            <SortDropdown />
          </div>
        )}

        {renderContent()}
      </AppLayout>

      <PromptCreateForm
        open={isCreating}
        onOpenChange={setIsCreating}
        folders={folders}
        allTags={allTags}
        onSubmit={handleCreatePrompt}
      />

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        promptTitle={promptToDelete?.title ?? ""}
        onConfirm={handleDeletePrompt}
      />

      <MoveToFolderDialog
        open={moveDialogOpen}
        onOpenChange={setMoveDialogOpen}
        folders={folders}
        currentFolderId={promptToMove?.folderId}
        onMove={handleMoveToFolder}
      />
    </>
  );
}
