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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { parseTemplate, renderTemplate } from '@/lib/template-engine';
import type { TemplateVariable } from '@/lib/template-engine';
import type { PromptTemplate } from '@/lib/data/template-data';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { Copy, Eye } from 'lucide-react';
import { toastSuccess } from '@/hooks/useToastActions';

interface VariableFillDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: PromptTemplate | null;
}

export function VariableFillDialog({
  open,
  onOpenChange,
  template,
}: VariableFillDialogProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [showPreview, setShowPreview] = useState(false);
  const { copy } = useCopyToClipboard();

  const parsed = template ? parseTemplate(template.content) : null;

  const handleChange = useCallback(
    (name: string, value: string) => {
      setValues((prev) => ({ ...prev, [name]: value }));
    },
    []
  );

  const handleCopy = useCallback(async () => {
    if (!parsed) return;
    const rendered = renderTemplate(parsed.content, values);
    const success = await copy(rendered);
    if (success) toastSuccess('Copied to clipboard');
  }, [parsed, values, copy]);

  const handleClose = useCallback(() => {
    setValues({});
    setShowPreview(false);
    onOpenChange(false);
  }, [onOpenChange]);

  if (!parsed) return null;

  const rendered = renderTemplate(parsed.content, values);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Fill Template Variables</DialogTitle>
          <DialogDescription>
            Fill in the variables for &ldquo;{template?.name}&rdquo;
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {parsed.variables.map((variable: TemplateVariable) => (
            <div key={variable.name} className="space-y-1">
              <label className="text-sm font-medium">
                {variable.label}
                {variable.required && (
                  <span className="text-destructive ml-0.5">*</span>
                )}
              </label>
              {variable.type === 'multiline' ? (
                <Textarea
                  value={values[variable.name] ?? variable.defaultValue ?? ''}
                  onChange={(e) => handleChange(variable.name, e.target.value)}
                  placeholder={variable.label}
                  rows={3}
                />
              ) : variable.type === 'select' && variable.options ? (
                <select
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  value={values[variable.name] ?? variable.defaultValue ?? ''}
                  onChange={(e) => handleChange(variable.name, e.target.value)}
                >
                  <option value="">Select...</option>
                  {variable.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  type={variable.type === 'number' ? 'number' : 'text'}
                  value={values[variable.name] ?? variable.defaultValue ?? ''}
                  onChange={(e) => handleChange(variable.name, e.target.value)}
                  placeholder={variable.label}
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
          >
            <Eye className="mr-1 size-4" />
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </Button>
        </div>

        {showPreview && (
          <div className="rounded-md bg-muted p-3">
            <pre className="whitespace-pre-wrap text-sm">{rendered}</pre>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Close
          </Button>
          <Button onClick={handleCopy}>
            <Copy className="mr-1 size-4" />
            Copy Result
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
