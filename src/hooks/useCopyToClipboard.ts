"use client";

import { useState, useCallback } from "react";

interface CopyState {
  success: boolean;
  error: string | null;
}

export function useCopyToClipboard() {
  const [state, setState] = useState<CopyState>({
    success: false,
    error: null,
  });

  const copy = useCallback(async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback for older browsers
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setState({ success: true, error: null });
      setTimeout(() => setState({ success: false, error: null }), 2000);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to copy";
      setState({ success: false, error: message });
      return false;
    }
  }, []);

  return { copy, ...state };
}
