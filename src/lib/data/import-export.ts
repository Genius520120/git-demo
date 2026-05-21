import { db } from '@/lib/db';
import type { Prompt, Folder, Tag, PromptTag } from '@/types';

interface ExportData {
  version: string;
  exportedAt: string;
  prompts: Prompt[];
  folders: Folder[];
  tags: Tag[];
  promptTags: PromptTag[];
}

export async function exportAllAsJson(): Promise<string> {
  const [prompts, folders, tags, promptTags] = await Promise.all([
    db.prompts.toArray(),
    db.folders.toArray(),
    db.tags.toArray(),
    db.promptTags.toArray(),
  ]);

  const data: ExportData = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    prompts,
    folders,
    tags,
    promptTags,
  };

  return JSON.stringify(data, null, 2);
}

export function exportPromptsAsCsv(prompts: Prompt[]): string {
  const headers = ['id', 'title', 'content', 'folderId', 'isFavorite', 'createdAt', 'updatedAt'];
  const escapeCsvField = (value: unknown): string => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = prompts.map((prompt) =>
    headers
      .map((key) => escapeCsvField(prompt[key as keyof Prompt]))
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

export type DuplicateStrategy = 'skip' | 'overwrite' | 'keep_both';

interface ImportResult {
  imported: number;
  skipped: number;
  overwritten: number;
  errors: string[];
}

export async function importFromJson(
  jsonString: string,
  strategy: DuplicateStrategy = 'skip'
): Promise<ImportResult> {
  const result: ImportResult = { imported: 0, skipped: 0, overwritten: 0, errors: [] };

  let parsed: ExportData;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    result.errors.push('Invalid JSON format');
    return result;
  }

  if (!parsed.version || !parsed.prompts || !parsed.folders || !parsed.tags) {
    result.errors.push('Invalid export format: missing required fields');
    return result;
  }

  // Import folders
  for (const folder of parsed.folders) {
    const existing = await db.folders.get(folder.id);
    if (existing) {
      if (strategy === 'overwrite') {
        await db.folders.put(folder);
        result.overwritten++;
      } else if (strategy === 'keep_both') {
        folder.id = crypto.randomUUID();
        await db.folders.add(folder);
        result.imported++;
      } else {
        result.skipped++;
      }
    } else {
      await db.folders.add(folder);
      result.imported++;
    }
  }

  // Import tags
  for (const tag of parsed.tags) {
    const existing = await db.tags.get(tag.id);
    if (existing) {
      if (strategy === 'overwrite') {
        await db.tags.put(tag);
        result.overwritten++;
      } else if (strategy === 'keep_both') {
        tag.id = crypto.randomUUID();
        await db.tags.add(tag);
        result.imported++;
      } else {
        result.skipped++;
      }
    } else {
      await db.tags.add(tag);
      result.imported++;
    }
  }

  // Import prompts
  for (const prompt of parsed.prompts) {
    const existing = await db.prompts.get(prompt.id);
    if (existing) {
      if (strategy === 'overwrite') {
        await db.prompts.put(prompt);
        result.overwritten++;
      } else if (strategy === 'keep_both') {
        prompt.id = crypto.randomUUID();
        await db.prompts.add(prompt);
        result.imported++;
      } else {
        result.skipped++;
      }
    } else {
      await db.prompts.add(prompt);
      result.imported++;
    }
  }

  // Import prompt-tag associations
  if (parsed.promptTags) {
    for (const pt of parsed.promptTags) {
      try {
        await db.promptTags.add(pt);
      } catch {
        // Duplicate compound key, skip silently
      }
    }
  }

  return result;
}
