'use client';

import { useState, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { exportAllAsJson, exportPromptsAsCsv, importFromJson } from '@/lib/data/import-export';
import type { DuplicateStrategy } from '@/lib/data/import-export';
import type { Prompt } from '@/types';
import { Download, Upload, FileJson, FileSpreadsheet } from 'lucide-react';
import { toastSuccess, toastError } from '@/hooks/useToastActions';

interface ImportExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prompts: Prompt[];
  onImportComplete: () => void;
}

type ExportFormat = 'json' | 'csv';

export function ImportExportDialog({
  open,
  onOpenChange,
  prompts,
  onImportComplete,
}: ImportExportDialogProps) {
  const [mode, setMode] = useState<'export' | 'import'>('export');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('json');
  const [duplicateStrategy, setDuplicateStrategy] =
    useState<DuplicateStrategy>('skip');
  const [isDragging, setIsDragging] = useState(false);
  const [importPreview, setImportPreview] = useState<{
    prompts: number;
    folders: number;
    tags: number;
  } | null>(null);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleExport = useCallback(async () => {
    try {
      setIsProcessing(true);
      let content: string;
      let filename: string;
      let mimeType: string;

      if (exportFormat === 'json') {
        content = await exportAllAsJson();
        filename = `prompt-library-export-${new Date().toISOString().split('T')[0]}.json`;
        mimeType = 'application/json';
      } else {
        content = exportPromptsAsCsv(prompts);
        filename = `prompt-library-export-${new Date().toISOString().split('T')[0]}.csv`;
        mimeType = 'text/csv';
      }

      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      toastSuccess('Export completed');
      onOpenChange(false);
    } catch {
      toastError('Export failed');
    } finally {
      setIsProcessing(false);
    }
  }, [exportFormat, prompts, onOpenChange]);

  const handleFileSelect = useCallback(
    async (file: File) => {
      setImportFile(file);
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        setImportPreview({
          prompts: parsed.prompts?.length ?? 0,
          folders: parsed.folders?.length ?? 0,
          tags: parsed.tags?.length ?? 0,
        });
      } catch {
        setImportPreview(null);
        toastError('Invalid file format');
      }
    },
    []
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const handleImport = useCallback(async () => {
    if (!importFile) return;
    try {
      setIsProcessing(true);
      const text = await importFile.text();
      const result = await importFromJson(text, duplicateStrategy);
      toastSuccess(
        `Imported: ${result.imported}, Skipped: ${result.skipped}, Overwritten: ${result.overwritten}`
      );
      setImportFile(null);
      setImportPreview(null);
      onImportComplete();
      onOpenChange(false);
    } catch {
      toastError('Import failed');
    } finally {
      setIsProcessing(false);
    }
  }, [importFile, duplicateStrategy, onImportComplete, onOpenChange]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Import / Export</DialogTitle>
          <DialogDescription>
            Export your library or import from a file
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 border-b pb-2">
          <Button
            variant={mode === 'export' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMode('export')}
          >
            <Download className="mr-1 size-4" />
            Export
          </Button>
          <Button
            variant={mode === 'import' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMode('import')}
          >
            <Upload className="mr-1 size-4" />
            Import
          </Button>
        </div>

        {mode === 'export' ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Format</label>
              <div className="flex gap-2">
                <Button
                  variant={exportFormat === 'json' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setExportFormat('json')}
                >
                  <FileJson className="mr-1 size-4" />
                  JSON (full library)
                </Button>
                <Button
                  variant={exportFormat === 'csv' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setExportFormat('csv')}
                >
                  <FileSpreadsheet className="mr-1 size-4" />
                  CSV (prompts only)
                </Button>
              </div>
            </div>

            <DialogFooter>
              <Button onClick={handleExport} disabled={isProcessing}>
                <Download className="mr-1 size-4" />
                {isProcessing ? 'Exporting...' : 'Download'}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={`rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
                isDragging
                  ? 'border-primary bg-primary/5'
                  : 'border-muted-foreground/25'
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <Upload className="mx-auto mb-2 size-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Drag and drop a JSON file here, or click to browse
              </p>
              <input
                type="file"
                accept=".json"
                className="mt-2 text-sm"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />
            </div>

            {importPreview && (
              <div className="rounded-md bg-muted p-3 text-sm">
                <p className="font-medium">Preview:</p>
                <p>{importPreview.prompts} prompts</p>
                <p>{importPreview.folders} folders</p>
                <p>{importPreview.tags} tags</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Duplicate handling
              </label>
              <div className="flex gap-2">
                {(
                  [
                    { value: 'skip', label: 'Skip' },
                    { value: 'overwrite', label: 'Overwrite' },
                    { value: 'keep_both', label: 'Keep both' },
                  ] as const
                ).map((opt) => (
                  <Button
                    key={opt.value}
                    variant={
                      duplicateStrategy === opt.value ? 'default' : 'outline'
                    }
                    size="sm"
                    onClick={() => setDuplicateStrategy(opt.value)}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            </div>

            <DialogFooter>
              <Button
                onClick={handleImport}
                disabled={!importFile || isProcessing}
              >
                <Upload className="mr-1 size-4" />
                {isProcessing ? 'Importing...' : 'Import'}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
