import { describe, it, expect } from 'vitest'
import {
  buildFolderTree,
  getFolderPath,
  getDescendantIds,
  sortFolders,
  getPromptCountByFolder,
} from '@/lib/folder-utils'
import type { Folder, Prompt } from '@/types'

function makeFolder(overrides: Partial<Folder> & { id: string; name: string }): Folder {
  return {
    parentId: null,
    icon: '📁',
    color: '#6B7280',
    sortOrder: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }
}

function makePrompt(overrides: Partial<Prompt> & { id: string; title: string }): Prompt {
  return {
    content: 'test content',
    folderId: null,
    isFavorite: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }
}

describe('buildFolderTree', () => {
  it('converts empty list to empty tree', () => {
    expect(buildFolderTree([])).toEqual([])
  })

  it('converts flat list of root folders to tree', () => {
    const folders = [
      makeFolder({ id: '1', name: 'A', sortOrder: 0 }),
      makeFolder({ id: '2', name: 'B', sortOrder: 1 }),
    ]
    const tree = buildFolderTree(folders)
    expect(tree).toHaveLength(2)
    expect(tree[0].id).toBe('1')
    expect(tree[1].id).toBe('2')
    expect(tree[0].children).toEqual([])
    expect(tree[1].children).toEqual([])
  })

  it('builds parent-child relationships', () => {
    const folders = [
      makeFolder({ id: '1', name: 'Root', sortOrder: 0 }),
      makeFolder({ id: '2', name: 'Child', parentId: '1', sortOrder: 0 }),
    ]
    const tree = buildFolderTree(folders)
    expect(tree).toHaveLength(1)
    expect(tree[0].id).toBe('1')
    expect(tree[0].children).toHaveLength(1)
    expect(tree[0].children[0].id).toBe('2')
  })

  it('builds deeply nested tree', () => {
    const folders = [
      makeFolder({ id: '1', name: 'Root', sortOrder: 0 }),
      makeFolder({ id: '2', name: 'Child', parentId: '1', sortOrder: 0 }),
      makeFolder({ id: '3', name: 'Grandchild', parentId: '2', sortOrder: 0 }),
    ]
    const tree = buildFolderTree(folders)
    expect(tree[0].children[0].children[0].id).toBe('3')
  })

  it('sorts by sortOrder then name', () => {
    const folders = [
      makeFolder({ id: '1', name: 'B', sortOrder: 1 }),
      makeFolder({ id: '2', name: 'A', sortOrder: 0 }),
      makeFolder({ id: '3', name: 'C', sortOrder: 0 }),
    ]
    const tree = buildFolderTree(folders)
    expect(tree[0].id).toBe('2') // sortOrder 0, name A
    expect(tree[1].id).toBe('3') // sortOrder 0, name C
    expect(tree[2].id).toBe('1') // sortOrder 1
  })

  it('handles orphan folders with invalid parentId as roots', () => {
    const folders = [
      makeFolder({ id: '1', name: 'Orphan', parentId: 'nonexistent', sortOrder: 0 }),
    ]
    const tree = buildFolderTree(folders)
    expect(tree).toHaveLength(1)
    expect(tree[0].id).toBe('1')
  })
})

describe('getFolderPath', () => {
  it('returns path for root folder', () => {
    const folders = [makeFolder({ id: '1', name: 'Root', parentId: null })]
    const path = getFolderPath(folders, '1')
    expect(path).toHaveLength(1)
    expect(path[0].id).toBe('1')
  })

  it('returns path from root to nested folder', () => {
    const folders = [
      makeFolder({ id: '1', name: 'Root', parentId: null }),
      makeFolder({ id: '2', name: 'Child', parentId: '1' }),
      makeFolder({ id: '3', name: 'Grandchild', parentId: '2' }),
    ]
    const path = getFolderPath(folders, '3')
    expect(path).toHaveLength(3)
    expect(path[0].id).toBe('1')
    expect(path[1].id).toBe('2')
    expect(path[2].id).toBe('3')
  })

  it('returns empty path for non-existent folder', () => {
    const folders = [makeFolder({ id: '1', name: 'Root', parentId: null })]
    const path = getFolderPath(folders, 'nonexistent')
    expect(path).toHaveLength(0)
  })
})

describe('getDescendantIds', () => {
  it('returns empty array for folder with no children', () => {
    const folders = [makeFolder({ id: '1', name: 'Root', parentId: null })]
    const descendants = getDescendantIds(folders, '1')
    expect(descendants).toEqual([])
  })

  it('returns direct children IDs', () => {
    const folders = [
      makeFolder({ id: '1', name: 'Root', parentId: null }),
      makeFolder({ id: '2', name: 'Child1', parentId: '1' }),
      makeFolder({ id: '3', name: 'Child2', parentId: '1' }),
    ]
    const descendants = getDescendantIds(folders, '1')
    expect(descendants).toHaveLength(2)
    expect(descendants).toContain('2')
    expect(descendants).toContain('3')
  })

  it('returns all descendants including nested', () => {
    const folders = [
      makeFolder({ id: '1', name: 'Root', parentId: null }),
      makeFolder({ id: '2', name: 'Child', parentId: '1' }),
      makeFolder({ id: '3', name: 'Grandchild', parentId: '2' }),
    ]
    const descendants = getDescendantIds(folders, '1')
    expect(descendants).toHaveLength(2)
    expect(descendants).toContain('2')
    expect(descendants).toContain('3')
  })
})

describe('sortFolders', () => {
  it('sorts by sortOrder first', () => {
    const folders = [
      makeFolder({ id: '1', name: 'A', sortOrder: 2 }),
      makeFolder({ id: '2', name: 'B', sortOrder: 0 }),
      makeFolder({ id: '3', name: 'C', sortOrder: 1 }),
    ]
    const sorted = sortFolders(folders)
    expect(sorted[0].id).toBe('2')
    expect(sorted[1].id).toBe('3')
    expect(sorted[2].id).toBe('1')
  })

  it('sorts by name when sortOrder is equal', () => {
    const folders = [
      makeFolder({ id: '1', name: 'Charlie', sortOrder: 0 }),
      makeFolder({ id: '2', name: 'Alice', sortOrder: 0 }),
      makeFolder({ id: '3', name: 'Bob', sortOrder: 0 }),
    ]
    const sorted = sortFolders(folders)
    expect(sorted[0].name).toBe('Alice')
    expect(sorted[1].name).toBe('Bob')
    expect(sorted[2].name).toBe('Charlie')
  })

  it('does not mutate original array', () => {
    const folders = [
      makeFolder({ id: '1', name: 'B', sortOrder: 1 }),
      makeFolder({ id: '2', name: 'A', sortOrder: 0 }),
    ]
    const sorted = sortFolders(folders)
    expect(sorted[0].id).toBe('2')
    expect(folders[0].id).toBe('1') // original unchanged
  })
})

describe('getPromptCountByFolder', () => {
  it('returns 0 for folder with no prompts', () => {
    const prompts: Prompt[] = []
    const folders = [makeFolder({ id: '1', name: 'Root', parentId: null })]
    expect(getPromptCountByFolder(prompts, '1', folders)).toBe(0)
  })

  it('counts prompts in folder only', () => {
    const prompts = [
      makePrompt({ id: 'p1', title: 'P1', folderId: '1' }),
      makePrompt({ id: 'p2', title: 'P2', folderId: '2' }),
    ]
    const folders = [
      makeFolder({ id: '1', name: 'Root', parentId: null }),
      makeFolder({ id: '2', name: 'Other', parentId: null }),
    ]
    expect(getPromptCountByFolder(prompts, '1', folders)).toBe(1)
  })

  it('counts prompts including subfolders', () => {
    const prompts = [
      makePrompt({ id: 'p1', title: 'P1', folderId: '1' }),
      makePrompt({ id: 'p2', title: 'P2', folderId: '2' }),
      makePrompt({ id: 'p3', title: 'P3', folderId: '3' }),
    ]
    const folders = [
      makeFolder({ id: '1', name: 'Root', parentId: null }),
      makeFolder({ id: '2', name: 'Child', parentId: '1' }),
      makeFolder({ id: '3', name: 'Other', parentId: null }),
    ]
    expect(getPromptCountByFolder(prompts, '1', folders)).toBe(2)
  })

  it('excludes prompts with null folderId', () => {
    const prompts = [
      makePrompt({ id: 'p1', title: 'P1', folderId: null }),
      makePrompt({ id: 'p2', title: 'P2', folderId: '1' }),
    ]
    const folders = [makeFolder({ id: '1', name: 'Root', parentId: null })]
    expect(getPromptCountByFolder(prompts, '1', folders)).toBe(1)
  })
})
