"use client";

import React, { useEffect } from "react";
import { Menu, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/stores/AppContext";
import { SearchBar } from "@/components/search/SearchBar";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import type { Tag } from "@/types";

interface AppLayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  onNewPrompt?: () => void;
  allTags?: Tag[];
}

export function AppLayout({ children, sidebar, onNewPrompt, allTags = [] }: AppLayoutProps) {
  const { state, toggleSidebar, setSidebarOpen } = useApp();
  const { sidebarOpen } = state;

  // Close sidebar on mobile when clicking overlay
  const handleOverlayClick = React.useCallback(() => {
    setSidebarOpen(false);
  }, [setSidebarOpen]);

  // Responsive defaults: collapse sidebar on smaller screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      } else if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [setSidebarOpen]);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden transition-opacity"
          onClick={handleOverlayClick}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 w-[280px] border-r border-sidebar-border bg-sidebar
          transform transition-transform duration-300 ease-in-out
          md:relative md:z-auto md:transition-[width,transform] md:duration-300 md:ease-in-out
          ${sidebarOpen ? "translate-x-0 md:w-[280px]" : "-translate-x-full md:translate-x-0 md:w-0"}
        `}
      >
        {sidebarOpen && (
          <div className="flex h-full flex-col overflow-hidden">
            {sidebar}
          </div>
        )}
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-14 items-center gap-3 border-b border-border px-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            <Menu className="size-5" />
          </Button>

          <h1 className="text-lg font-semibold hidden sm:block">Prompt Library</h1>

          <SearchBar allTags={allTags} />

          <div className="ml-auto flex items-center gap-1">
            <Button size="sm" onClick={onNewPrompt} className="hidden sm:flex">
              <Plus className="mr-1 size-4" />
              New Prompt
            </Button>
            <Button size="icon" onClick={onNewPrompt} className="sm:hidden" aria-label="New Prompt">
              <Plus className="size-4" />
            </Button>
            <ThemeToggle />
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
