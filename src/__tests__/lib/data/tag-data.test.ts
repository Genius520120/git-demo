import { describe, it, expect, beforeEach } from 'vitest'
import { db } from '@/lib/db'
import {
  getAllTags,
  getTagByName,
  createTag,
  updateTag,
  deleteTag,
  getTagsForPrompt,
  addTagToPrompt,
  removeTagFromPrompt,
} from '@/lib/data/tag-data'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('createTag', () => {
  it('creates a tag with UUID', async () => {
    const tag = await createTag({ name: 'Important', color: '#FF0000' })
    expect(tag.id).toBeTruthy()
    expect(tag.name).toBe('Important')
    expect(tag.color).toBe('#FF0000')
    expect(tag.createdAt).toBeInstanceOf(Date)
  })
})

describe('getAllTags', () => {
  it('returns empty array when no tags exist', async () => {
    const tags = await getAllTags()
    expect(tags).toEqual([])
  })

  it('returns all created tags', async () => {
    await createTag({ name: 'A', color: '#FF0000' })
    await createTag({ name: 'B', color: '#00FF00' })
    const tags = await getAllTags()
    expect(tags).toHaveLength(2)
  })
})

describe('getTagByName', () => {
  it('finds tag by name', async () => {
    await createTag({ name: 'Important', color: '#FF0000' })
    const tag = await getTagByName('Important')
    expect(tag).toBeDefined()
    expect(tag!.name).toBe('Important')
  })

  it('returns undefined for non-existent name', async () => {
    const tag = await getTagByName('NonExistent')
    expect(tag).toBeUndefined()
  })
})

describe('updateTag', () => {
  it('updates tag fields', async () => {
    const created = await createTag({ name: 'Old', color: '#FF0000' })
    const updated = await updateTag(created.id, { name: 'New', color: '#00FF00' })
    expect(updated).not.toBeNull()
    expect(updated!.name).toBe('New')
    expect(updated!.color).toBe('#00FF00')
  })

  it('returns null for non-existent tag', async () => {
    const result = await updateTag('nonexistent', { name: 'New' })
    expect(result).toBeNull()
  })
})

describe('deleteTag', () => {
  it('removes the tag', async () => {
    const created = await createTag({ name: 'Delete', color: '#FF0000' })
    const result = await deleteTag(created.id)
    expect(result).toBe(true)
    const tags = await getAllTags()
    expect(tags).toHaveLength(0)
  })

  it('removes associated prompt-tag associations', async () => {
    const tag = await createTag({ name: 'Tag', color: '#FF0000' })
    await db.promptTags.add({ promptId: 'p1', tagId: tag.id })
    await deleteTag(tag.id)
    const pts = await db.promptTags.where('tagId').equals(tag.id).toArray()
    expect(pts).toHaveLength(0)
  })

  it('returns false for non-existent tag', async () => {
    const result = await deleteTag('nonexistent')
    expect(result).toBe(false)
  })
})

describe('addTagToPrompt / removeTagFromPrompt', () => {
  it('adds a tag to a prompt', async () => {
    const pt = await addTagToPrompt('prompt-1', 'tag-1')
    expect(pt.promptId).toBe('prompt-1')
    expect(pt.tagId).toBe('tag-1')
  })

  it('retrieves tags for a prompt', async () => {
    const tag1 = await createTag({ name: 'A', color: '#FF0000' })
    const tag2 = await createTag({ name: 'B', color: '#00FF00' })
    await addTagToPrompt('prompt-1', tag1.id)
    await addTagToPrompt('prompt-1', tag2.id)
    const tags = await getTagsForPrompt('prompt-1')
    expect(tags).toHaveLength(2)
  })

  it('removes a tag from a prompt', async () => {
    await addTagToPrompt('prompt-1', 'tag-1')
    const result = await removeTagFromPrompt('prompt-1', 'tag-1')
    expect(result).toBe(true)
    const pts = await db.promptTags.toArray()
    expect(pts).toHaveLength(0)
  })

  it('returns false when removing non-existent association', async () => {
    const result = await removeTagFromPrompt('prompt-1', 'nonexistent')
    expect(result).toBe(false)
  })
})
