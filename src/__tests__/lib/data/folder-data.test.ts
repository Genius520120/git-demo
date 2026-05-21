import { describe, it, expect, beforeEach } from 'vitest'
import { db } from '@/lib/db'
import {
  getAllFolders,
  getFolderById,
  createFolder,
  updateFolder,
  deleteFolder,
  getFolderTree,
} from '@/lib/data/folder-data'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('createFolder', () => {
  it('creates a folder with UUID and timestamps', async () => {
    const folder = await createFolder({ name: 'Test Folder' })
    expect(folder.id).toBeTruthy()
    expect(folder.name).toBe('Test Folder')
    expect(folder.createdAt).toBeInstanceOf(Date)
    expect(folder.updatedAt).toBeInstanceOf(Date)
    expect(folder.parentId).toBeNull()
    expect(folder.icon).toBe('📁')
    expect(folder.color).toBe('#6B7280')
  })

  it('creates a folder with custom options', async () => {
    const folder = await createFolder({
      name: 'Custom',
      parentId: 'parent-1',
      icon: '📂',
      color: '#FF0000',
    })
    expect(folder.parentId).toBe('parent-1')
    expect(folder.icon).toBe('📂')
    expect(folder.color).toBe('#FF0000')
  })

  it('assigns incrementing sortOrder', async () => {
    const f1 = await createFolder({ name: 'First' })
    const f2 = await createFolder({ name: 'Second' })
    expect(f2.sortOrder).toBeGreaterThan(f1.sortOrder)
  })
})

describe('getAllFolders', () => {
  it('returns empty array when no folders exist', async () => {
    const folders = await getAllFolders()
    expect(folders).toEqual([])
  })

  it('returns all created folders', async () => {
    await createFolder({ name: 'A' })
    await createFolder({ name: 'B' })
    const folders = await getAllFolders()
    expect(folders).toHaveLength(2)
  })
})

describe('getFolderById', () => {
  it('returns specific folder by id', async () => {
    const created = await createFolder({ name: 'Test' })
    const found = await getFolderById(created.id)
    expect(found).toBeDefined()
    expect(found!.name).toBe('Test')
  })

  it('returns undefined for non-existent id', async () => {
    const found = await getFolderById('nonexistent')
    expect(found).toBeUndefined()
  })
})

describe('updateFolder', () => {
  it('updates fields and updatedAt', async () => {
    const created = await createFolder({ name: 'Old' })
    const updated = await updateFolder(created.id, { name: 'New' })
    expect(updated).not.toBeNull()
    expect(updated!.name).toBe('New')
    expect(updated!.updatedAt.getTime()).toBeGreaterThanOrEqual(created.updatedAt.getTime())
  })

  it('returns null for non-existent folder', async () => {
    const result = await updateFolder('nonexistent', { name: 'New' })
    expect(result).toBeNull()
  })
})

describe('deleteFolder', () => {
  it('removes the folder', async () => {
    const created = await createFolder({ name: 'Delete' })
    const result = await deleteFolder(created.id)
    expect(result).toBe(true)
    const found = await getFolderById(created.id)
    expect(found).toBeUndefined()
  })

  it('recursively deletes child folders', async () => {
    const parent = await createFolder({ name: 'Parent' })
    const child = await createFolder({ name: 'Child', parentId: parent.id })
    await deleteFolder(parent.id)
    const childFound = await getFolderById(child.id)
    expect(childFound).toBeUndefined()
  })

  it('moves prompts to root (folderId=null) when folder is deleted', async () => {
    const folder = await createFolder({ name: 'WithPrompts' })
    await db.prompts.add({
      id: 'p1',
      title: 'Test',
      content: 'content',
      folderId: folder.id,
      isFavorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await deleteFolder(folder.id)
    const prompt = await db.prompts.get('p1')
    expect(prompt!.folderId).toBeNull()
  })
})

describe('getFolderTree', () => {
  it('returns empty tree when no folders', async () => {
    const tree = await getFolderTree()
    expect(tree).toEqual([])
  })

  it('builds tree correctly with parent-child relationships', async () => {
    const parent = await createFolder({ name: 'Parent' })
    await createFolder({ name: 'Child', parentId: parent.id })
    const tree = await getFolderTree()
    expect(tree).toHaveLength(1)
    expect(tree[0].name).toBe('Parent')
    expect(tree[0].children).toHaveLength(1)
    expect(tree[0].children[0].name).toBe('Child')
  })

  it('sorts children by sortOrder', async () => {
    const parent = await createFolder({ name: 'Parent' })
    // Create children with explicit sortOrder via direct DB insert
    await db.folders.add({
      id: 'c1',
      name: 'B-Child',
      parentId: parent.id,
      icon: '📁',
      color: '#6B7280',
      sortOrder: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await db.folders.add({
      id: 'c2',
      name: 'A-Child',
      parentId: parent.id,
      icon: '📁',
      color: '#6B7280',
      sortOrder: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    const tree = await getFolderTree()
    expect(tree[0].children[0].name).toBe('A-Child')
    expect(tree[0].children[1].name).toBe('B-Child')
  })
})
