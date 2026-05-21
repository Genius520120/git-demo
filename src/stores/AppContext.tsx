"use client";

import React, { createContext, useContext, useReducer, useCallback } from "react";
import type { ViewMode, SortOption } from "@/types";
import { DEFAULT_SORT } from "@/types";

export interface AppState {
  selectedFolderId: string | null;
  selectedPromptId: string | null;
  sidebarOpen: boolean;
  viewMode: ViewMode;
  searchQuery: string;
  isCreating: boolean;
  isEditing: boolean;
  sortOption: SortOption;
  tagFilters: string[];
}

type AppAction =
  | { type: "SET_SELECTED_FOLDER"; payload: string | null }
  | { type: "SET_SELECTED_PROMPT"; payload: string | null }
  | { type: "TOGGLE_SIDEBAR" }
  | { type: "SET_SIDEBAR_OPEN"; payload: boolean }
  | { type: "SET_VIEW_MODE"; payload: ViewMode }
  | { type: "SET_SEARCH_QUERY"; payload: string }
  | { type: "SET_IS_CREATING"; payload: boolean }
  | { type: "SET_IS_EDITING"; payload: boolean }
  | { type: "SET_SORT_OPTION"; payload: SortOption }
  | { type: "TOGGLE_TAG_FILTER"; payload: string }
  | { type: "CLEAR_TAG_FILTERS" };

const initialState: AppState = {
  selectedFolderId: null,
  selectedPromptId: null,
  sidebarOpen: true,
  viewMode: "list",
  searchQuery: "",
  isCreating: false,
  isEditing: false,
  sortOption: DEFAULT_SORT,
  tagFilters: [],
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_SELECTED_FOLDER":
      return { ...state, selectedFolderId: action.payload };
    case "SET_SELECTED_PROMPT":
      return { ...state, selectedPromptId: action.payload, isEditing: false };
    case "TOGGLE_SIDEBAR":
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case "SET_SIDEBAR_OPEN":
      return { ...state, sidebarOpen: action.payload };
    case "SET_VIEW_MODE":
      return { ...state, viewMode: action.payload };
    case "SET_SEARCH_QUERY":
      return { ...state, searchQuery: action.payload };
    case "SET_IS_CREATING":
      return { ...state, isCreating: action.payload };
    case "SET_IS_EDITING":
      return { ...state, isEditing: action.payload };
    case "SET_SORT_OPTION":
      return { ...state, sortOption: action.payload };
    case "TOGGLE_TAG_FILTER": {
      const tag = action.payload;
      const exists = state.tagFilters.includes(tag);
      return {
        ...state,
        tagFilters: exists
          ? state.tagFilters.filter((t) => t !== tag)
          : [...state.tagFilters, tag],
      };
    }
    case "CLEAR_TAG_FILTERS":
      return { ...state, tagFilters: [] };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  setSelectedFolder: (id: string | null) => void;
  setSelectedPrompt: (id: string | null) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setViewMode: (mode: ViewMode) => void;
  setSearchQuery: (query: string) => void;
  setIsCreating: (creating: boolean) => void;
  setIsEditing: (editing: boolean) => void;
  setSortOption: (option: SortOption) => void;
  toggleTagFilter: (tag: string) => void;
  clearTagFilters: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const setSelectedFolder = useCallback((id: string | null) => {
    dispatch({ type: "SET_SELECTED_FOLDER", payload: id });
  }, []);

  const setSelectedPrompt = useCallback((id: string | null) => {
    dispatch({ type: "SET_SELECTED_PROMPT", payload: id });
  }, []);

  const toggleSidebar = useCallback(() => {
    dispatch({ type: "TOGGLE_SIDEBAR" });
  }, []);

  const setSidebarOpen = useCallback((open: boolean) => {
    dispatch({ type: "SET_SIDEBAR_OPEN", payload: open });
  }, []);

  const setViewMode = useCallback((mode: ViewMode) => {
    dispatch({ type: "SET_VIEW_MODE", payload: mode });
  }, []);

  const setSearchQuery = useCallback((query: string) => {
    dispatch({ type: "SET_SEARCH_QUERY", payload: query });
  }, []);

  const setIsCreating = useCallback((creating: boolean) => {
    dispatch({ type: "SET_IS_CREATING", payload: creating });
  }, []);

  const setIsEditing = useCallback((editing: boolean) => {
    dispatch({ type: "SET_IS_EDITING", payload: editing });
  }, []);

  const setSortOption = useCallback((option: SortOption) => {
    dispatch({ type: "SET_SORT_OPTION", payload: option });
  }, []);

  const toggleTagFilter = useCallback((tag: string) => {
    dispatch({ type: "TOGGLE_TAG_FILTER", payload: tag });
  }, []);

  const clearTagFilters = useCallback(() => {
    dispatch({ type: "CLEAR_TAG_FILTERS" });
  }, []);

  return (
    <AppContext.Provider
      value={{
        state,
        setSelectedFolder,
        setSelectedPrompt,
        toggleSidebar,
        setSidebarOpen,
        setViewMode,
        setSearchQuery,
        setIsCreating,
        setIsEditing,
        setSortOption,
        toggleTagFilter,
        clearTagFilters,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
