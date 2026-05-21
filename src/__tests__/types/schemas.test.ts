import { describe, it, expect } from 'vitest'
import {
  promptSchema,
  promptCreateSchema,
  folderSchema,
  tagSchema,
} from '@/types/schemas'

describe('promptSchema', () => {
  it('validates correct prompt data', () => {
    const data = {
      id: '1',
      title: 'Test',
      content: 'Content',
      folderId: null,
      isFavorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    const result = promptSchema.safeParse(data)
    expect(result.success).toBe(true)
  })

  it('rejects missing title', () => {
    const data = {
      id: '1',
      title: '',
      content: 'Content',
      folderId: null,
      isFavorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    const result = promptSchema.safeParse(data)
    expect(result.success).toBe(false)
  })

  it('rejects missing content', () => {
    const data = {
      id: '1',
      title: 'Test',
      content: '',
      folderId: null,
      isFavorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    const result = promptSchema.safeParse(data)
    expect(result.success).toBe(false)
  })

  it('accepts null folderId', () => {
    const data = {
      id: '1',
      title: 'Test',
      content: 'Content',
      folderId: null,
      isFavorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    const result = promptSchema.safeParse(data)
    expect(result.success).toBe(true)
  })

  it('accepts string folderId', () => {
    const data = {
      id: '1',
      title: 'Test',
      content: 'Content',
      folderId: 'folder-1',
      isFavorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    const result = promptSchema.safeParse(data)
    expect(result.success).toBe(true)
  })
})

describe('promptCreateSchema', () => {
  it('requires title and content', () => {
    const result = promptCreateSchema.safeParse({
      title: 'Test',
      content: 'Content',
    })
    expect(result.success).toBe(true)
  })

  it('rejects empty title', () => {
    const result = promptCreateSchema.safeParse({
      title: '',
      content: 'Content',
    })
    expect(result.success).toBe(false)
  })

  it('rejects empty content', () => {
    const result = promptCreateSchema.safeParse({
      title: 'Test',
      content: '',
    })
    expect(result.success).toBe(false)
  })

  it('accepts optional fields', () => {
    const result = promptCreateSchema.safeParse({
      title: 'Test',
      content: 'Content',
      folderId: 'folder-1',
      isFavorite: true,
    })
    expect(result.success).toBe(true)
  })

  it('accepts null folderId', () => {
    const result = promptCreateSchema.safeParse({
      title: 'Test',
      content: 'Content',
      folderId: null,
    })
    expect(result.success).toBe(true)
  })
})

describe('folderSchema', () => {
  it('validates correct folder data', () => {
    const data = {
      id: '1',
      name: 'Folder',
      parentId: null,
      icon: '📁',
      color: '#6B7280',
      sortOrder: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    const result = folderSchema.safeParse(data)
    expect(result.success).toBe(true)
  })

  it('rejects empty name', () => {
    const data = {
      id: '1',
      name: '',
      parentId: null,
      icon: '📁',
      color: '#6B7280',
      sortOrder: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    const result = folderSchema.safeParse(data)
    expect(result.success).toBe(false)
  })

  it('rejects missing required fields', () => {
    const result = folderSchema.safeParse({
      id: '1',
      name: 'Folder',
    })
    expect(result.success).toBe(false)
  })
})

describe('tagSchema', () => {
  it('validates correct tag data', () => {
    const data = {
      id: '1',
      name: 'Important',
      color: '#FF0000',
      createdAt: new Date(),
    }
    const result = tagSchema.safeParse(data)
    expect(result.success).toBe(true)
  })

  it('rejects empty name', () => {
    const data = {
      id: '1',
      name: '',
      color: '#FF0000',
      createdAt: new Date(),
    }
    const result = tagSchema.safeParse(data)
    expect(result.success).toBe(false)
  })

  it('rejects missing required fields', () => {
    const result = tagSchema.safeParse({
      id: '1',
      name: 'Tag',
    })
    expect(result.success).toBe(false)
  })
})
