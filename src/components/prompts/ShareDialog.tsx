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
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import type { Prompt } from '@/types';
import { Copy, Download, FileJson, FileText, Type } from 'lucide-react';
import { toastSuccess } from '@/hooks/useToastActions';

type ShareFormat = 'text' | 'markdown' | 'json';

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prompt: Prompt | null;
}

function formatAsText(prompt: Prompt): string {
  return `${prompt.title}\n\n${prompt.content}`;
}

function formatAsMarkdown(prompt: Prompt): string {
  return `# ${prompt.title}\n\n${prompt.content}`;
}

function formatAsJson(prompt: Prompt): string {
  return JSON.stringify(
    {
      title: prompt.title,
      content: prompt.content,
      folderId: prompt.folderId,
      isFavorite: prompt.isFavorite,
      createdAt: prompt.createdAt,
      updatedAt: prompt.updatedAt,
    },
    null,
    2
  );
}

function getFilename(prompt: Prompt, format: ShareFormat): string {
  const slug = prompt.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const ext = format === 'json' ? 'json' : format === 'markdown' ? 'md' : 'txt';
  return `${slug}.${ext}`;
}

export function ShareDialog({ open, onOpenChange, prompt }: ShareDialogProps) {
  const [format, setFormat] = useState<ShareFormat>('text');
  const { copy } = useCopyToClipboard();

  const formatted = prompt
    ? format === 'text'
      ? formatAsText(prompt)
      : format === 'markdown'
        ? formatAsMarkdown(prompt)
        : formatAsJson(prompt)
    : '';

  const handleCopy = useCallback(async () => {
    const success = await copy(formatted);
    if (success) toastSuccess('Copied to clipboard');
  }, [formatted, copy]);

  const handleDownload = useCallback(() => {
    if (!prompt) return;
    const mimeType =
      format === 'json'
        ? 'application/json'
        : format === 'markdown'
          ? 'text/markdown'
          : 'text/plain';
    const blob = new Blob([formatted], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = getFilename(prompt, format);
    a.click();
    URL.revokeObjectURL(url);
    toastSuccess('File downloaded');
  }, [prompt, format, formatted]);

  if (!prompt) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share Prompt</DialogTitle>
          <DialogDescription>
            Share &ldquo;{prompt.title}&rdquo; in different formats
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Format</label>
            <div className="flex gap-2">
              <Button
                variant={format === 'text' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFormat('text')}
              >
                <Type className="mr-1 size-4" />
                Plain Text
              </Button>
              <Button
                variant={format === 'markdown' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFormat('markdown')}
              >
                <FileText className="mr-1 size-4" />
                Markdown
              </Button>
              <Button
                variant={format === 'json' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFormat('json')}
              >
                <FileJson className="mr-1 size-4" />
                JSON
              </Button>
            </div>
          </div>

          <div className="rounded-md bg-muted p-3 max-h-48 overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm">{formatted}</pre>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleDownload}>
            <Download className="mr-1 size-4" />
            Download
          </Button>
          <Button onClick={handleCopy}>
            <Copy className="mr-1 size-4" />
            Copy to Clipboard
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
