import Dexie, { type Table } from 'dexie';
import type { Prompt, Folder, Tag, PromptTag, UsageRecord } from '@/types';
import type { PromptTemplate } from '@/lib/data/template-data';

export class PromptLibraryDB extends Dexie {
  prompts!: Table<Prompt, string>;
  folders!: Table<Folder, string>;
  tags!: Table<Tag, string>;
  promptTags!: Table<PromptTag, string>;
  usageHistory!: Table<UsageRecord, string>;
  templates!: Table<PromptTemplate, string>;

  constructor() {
    super('PromptLibraryDB');
    this.version(1).stores({
      prompts: 'id, title, folderId, isFavorite, createdAt, updatedAt',
      folders: 'id, name, parentId, sortOrder, createdAt',
      tags: 'id, name',
      promptTags: '[promptId+tagId], promptId, tagId',
      usageHistory: 'id, promptId, timestamp',
    });
    this.version(2).stores({
      prompts: 'id, title, folderId, isFavorite, createdAt, updatedAt',
      folders: 'id, name, parentId, sortOrder, createdAt',
      tags: 'id, name',
      promptTags: '[promptId+tagId], promptId, tagId',
      usageHistory: 'id, promptId, timestamp',
      templates: 'id, name, category, isBuiltIn',
    });
  }
}

export const db = new PromptLibraryDB();
