import { describe, it, expect, beforeEach } from 'vitest'
import { db } from '@/lib/db'
import {
  exportAllAsJson,
  exportPromptsAsCsv,
  importFromJson,
} from '@/lib/data/import-export'
import { createPrompt } from '@/lib/data/prompt-data'
import { createFolder } from '@/lib/data/folder-data'
import { createTag } from '@/lib/data/tag-data'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('exportAllAsJson', () => {
  it('returns valid JSON', async () => {
    const json = await exportAllAsJson()
    const parsed = JSON.parse(json)
    expect(parsed.version).toBe('1.0.0')
    expect(parsed.exportedAt).toBeTruthy()
    expect(parsed.prompts).toEqual([])
    expect(parsed.folders).toEqual([])
    expect(parsed.tags).toEqual([])
    expect(parsed.promptTags).toEqual([])
  })

  it('includes all data', async () => {
    await createFolder({ name: 'Folder1' })
    await createPrompt({ title: 'Prompt1', content: 'Content1' })
    await createTag({ name: 'Tag1', color: '#FF0000' })

    const json = await exportAllAsJson()
    const parsed = JSON.parse(json)
    expect(parsed.folders).toHaveLength(1)
    expect(parsed.prompts).toHaveLength(1)
    expect(parsed.tags).toHaveLength(1)
  })
})

describe('exportPromptsAsCsv', () => {
  it('returns valid CSV with headers', async () => {
    const prompts = [
      {
        id: '1',
        title: 'Test',
        content: 'Content',
        folderId: null,
        isFavorite: false,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      },
    ]
    const csv = exportPromptsAsCsv(prompts)
    const lines = csv.split('\n')
    expect(lines[0]).toBe('id,title,content,folderId,isFavorite,createdAt,updatedAt')
    expect(lines).toHaveLength(2)
  })

  it('escapes fields with commas and quotes', () => {
    const prompts = [
      {
        id: '1',
        title: 'Hello, World',
        content: 'He said "hi"',
        folderId: null,
        isFavorite: false,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      },
    ]
    const csv = exportPromptsAsCsv(prompts)
    expect(csv).toContain('"Hello, World"')
    expect(csv).toContain('"He said ""hi"""')
  })

  it('returns only headers for empty prompts', () => {
    const csv = exportPromptsAsCsv([])
    const lines = csv.split('\n')
    expect(lines).toHaveLength(1)
    expect(lines[0]).toBe('id,title,content,folderId,isFavorite,createdAt,updatedAt')
  })
})

describe('importFromJson', () => {
  it('imports data correctly', async () => {
    const exportData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      prompts: [
        {
          id: 'p1',
          title: 'Imported',
          content: 'Content',
          folderId: null,
          isFavorite: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
      folders: [
        {
          id: 'f1',
          name: 'Folder',
          parentId: null,
          icon: '📁',
          color: '#6B7280',
          sortOrder: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
      tags: [
        {
          id: 't1',
          name: 'Tag',
          color: '#FF0000',
          createdAt: new Date().toISOString(),
        },
      ],
      promptTags: [],
    }

    const result = await importFromJson(JSON.stringify(exportData))
    expect(result.imported).toBe(3) // 1 prompt + 1 folder + 1 tag
    expect(result.errors).toHaveLength(0)

    const prompts = await db.prompts.toArray()
    expect(prompts).toHaveLength(1)
    expect(prompts[0].title).toBe('Imported')
  })

  it('handles invalid JSON', async () => {
    const result = await importFromJson('not json')
    expect(result.errors).toContain('Invalid JSON format')
  })

  it('handles invalid export format', async () => {
    const result = await importFromJson(JSON.stringify({ foo: 'bar' }))
    expect(result.errors).toContain('Invalid export format: missing required fields')
  })

  it('skips duplicates with default strategy', async () => {
    const folder = {
      id: 'f1',
      name: 'Folder',
      parentId: null,
      icon: '📁',
      color: '#6B7280',
      sortOrder: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await db.folders.add({
      ...folder,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const exportData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      prompts: [],
      folders: [folder],
      tags: [],
      promptTags: [],
    }

    const result = await importFromJson(JSON.stringify(exportData), 'skip')
    expect(result.skipped).toBe(1)
  })

  it('overwrites duplicates with overwrite strategy', async () => {
    const folder = {
      id: 'f1',
      name: 'Old Name',
      parentId: null,
      icon: '📁',
      color: '#6B7280',
      sortOrder: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await db.folders.add({
      ...folder,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const updatedFolder = { ...folder, name: 'New Name' }
    const exportData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      prompts: [],
      folders: [updatedFolder],
      tags: [],
      promptTags: [],
    }

    const result = await importFromJson(JSON.stringify(exportData), 'overwrite')
    expect(result.overwritten).toBe(1)
    const found = await db.folders.get('f1')
    expect(found!.name).toBe('New Name')
  })

  it('keeps both with keep_both strategy', async () => {
    const folder = {
      id: 'f1',
      name: 'Folder',
      parentId: null,
      icon: '📁',
      color: '#6B7280',
      sortOrder: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    await db.folders.add({
      ...folder,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const exportData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      prompts: [],
      folders: [folder],
      tags: [],
      promptTags: [],
    }

    const result = await importFromJson(JSON.stringify(exportData), 'keep_both')
    expect(result.imported).toBe(1)
    const allFolders = await db.folders.toArray()
    expect(allFolders).toHaveLength(2)
  })
})
