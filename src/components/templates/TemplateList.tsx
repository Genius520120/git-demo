'use client';

import { useState, useEffect, useCallback } from 'react';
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
import {
  getAllTemplates,
  createTemplate,
  deleteTemplate,
} from '@/lib/data/template-data';
import type { PromptTemplate, TemplateCreateInput } from '@/lib/data/template-data';
import { Plus, Trash2, FileText } from 'lucide-react';
import { toastSuccess, toastError } from '@/hooks/useToastActions';

interface TemplateListProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUseTemplate: (template: PromptTemplate) => void;
}

export function TemplateList({
  open,
  onOpenChange,
  onUseTemplate,
}: TemplateListProps) {
  const [templates, setTemplates] = useState<PromptTemplate[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTemplate, setNewTemplate] = useState<TemplateCreateInput>({
    name: '',
    description: '',
    content: '',
    category: 'Custom',
  });

  const loadTemplates = useCallback(async () => {
    const all = await getAllTemplates();
    setTemplates(all);
  }, []);

  useEffect(() => {
    if (open) loadTemplates();
  }, [open, loadTemplates]);

  const handleCreate = useCallback(async () => {
    if (!newTemplate.name.trim() || !newTemplate.content.trim()) {
      toastError('Name and content are required');
      return;
    }
    try {
      await createTemplate(newTemplate);
      toastSuccess('Template created');
      setNewTemplate({ name: '', description: '', content: '', category: 'Custom' });
      setShowCreateForm(false);
      await loadTemplates();
    } catch {
      toastError('Failed to create template');
    }
  }, [newTemplate, loadTemplates]);

  const handleDelete = useCallback(
    async (id: string) => {
      const success = await deleteTemplate(id);
      if (success) {
        toastSuccess('Template deleted');
        await loadTemplates();
      } else {
        toastError('Cannot delete built-in templates');
      }
    },
    [loadTemplates]
  );

  const categories = [...new Set(templates.map((t) => t.category))];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Prompt Templates</DialogTitle>
          <DialogDescription>
            Start from a template or create your own
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end">
          <Button
            size="sm"
            onClick={() => setShowCreateForm(!showCreateForm)}
          >
            <Plus className="mr-1 size-4" />
            Create Template
          </Button>
        </div>

        {showCreateForm && (
          <div className="space-y-3 rounded-md border p-3">
            <Input
              placeholder="Template name"
              value={newTemplate.name}
              onChange={(e) =>
                setNewTemplate({ ...newTemplate, name: e.target.value })
              }
            />
            <Input
              placeholder="Description"
              value={newTemplate.description}
              onChange={(e) =>
                setNewTemplate({
                  ...newTemplate,
                  description: e.target.value,
                })
              }
            />
            <Input
              placeholder="Category"
              value={newTemplate.category}
              onChange={(e) =>
                setNewTemplate({ ...newTemplate, category: e.target.value })
              }
            />
            <Textarea
              placeholder="Template content (use {{variable}} for dynamic fields)"
              value={newTemplate.content}
              onChange={(e) =>
                setNewTemplate({ ...newTemplate, content: e.target.value })
              }
              rows={4}
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </Button>
              <Button size="sm" onClick={handleCreate}>
                Create
              </Button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {categories.map((category) => (
            <div key={category}>
              <h3 className="mb-2 text-sm font-semibold text-muted-foreground">
                {category}
              </h3>
              <div className="grid gap-2">
                {templates
                  .filter((t) => t.category === category)
                  .map((template) => (
                    <div
                      key={template.id}
                      className="flex items-center justify-between rounded-md border p-3 hover:bg-accent/50 transition-colors"
                    >
                      <div
                        className="flex items-center gap-2 cursor-pointer flex-1 min-w-0"
                        onClick={() => onUseTemplate(template)}
                      >
                        <FileText className="size-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {template.name}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {template.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => onUseTemplate(template)}
                        >
                          Use
                        </Button>
                        {!template.isBuiltIn && (
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => handleDelete(template.id)}
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>

        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}
