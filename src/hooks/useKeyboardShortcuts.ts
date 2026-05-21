"use client";

import { useEffect, useCallback } from "react";
import { useApp } from "@/stores/AppContext";

interface KeyboardShortcutOptions {
  onNewPrompt?: () => void;
  onFocusSearch?: () => void;
  onSave?: () => void;
  onToggleFavorite?: () => void;
  onCloseModal?: () => void;
}

export function useKeyboardShortcuts(options: KeyboardShortcutOptions) {
  const { setIsCreating } = useApp();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey;

      // Ctrl+N: new prompt
      if (isCtrl && e.key === "n") {
        e.preventDefault();
        if (options.onNewPrompt) {
          options.onNewPrompt();
        } else {
          setIsCreating(true);
        }
      }

      // Ctrl+K: focus search
      if (isCtrl && e.key === "k") {
        e.preventDefault();
        options.onFocusSearch?.();
      }

      // Ctrl+S: save (when editing)
      if (isCtrl && e.key === "s") {
        e.preventDefault();
        options.onSave?.();
      }

      // Ctrl+D: toggle favorite
      if (isCtrl && e.key === "d") {
        e.preventDefault();
        options.onToggleFavorite?.();
      }

      // Escape: close modal
      if (e.key === "Escape") {
        options.onCloseModal?.();
      }
    },
    [options, setIsCreating]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}
