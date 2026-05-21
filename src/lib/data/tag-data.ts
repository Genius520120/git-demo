import { db } from '@/lib/db';
import type { Tag, PromptTag } from '@/types';

export async function getAllTags(): Promise<Tag[]> {
  try {
    return await db.tags.toArray();
  } catch (error) {
    console.error('Failed to get all tags:', error);
    return [];
  }
}

export async function getTagByName(name: string): Promise<Tag | undefined> {
  try {
    return await db.tags.where('name').equals(name).first();
  } catch (error) {
    console.error(`Failed to get tag with name ${name}:`, error);
    return undefined;
  }
}

export async function createTag(input: { name: string; color: string }): Promise<Tag> {
  try {
    const tag: Tag = {
      id: crypto.randomUUID(),
      name: input.name,
      color: input.color,
      createdAt: new Date(),
    };
    await db.tags.add(tag);
    return tag;
  } catch (error) {
    throw new Error(`Failed to create tag: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function updateTag(id: string, input: { name?: string; color?: string }): Promise<Tag | null> {
  try {
    const existing = await db.tags.get(id);
    if (!existing) return null;

    const updated: Tag = { ...existing, ...input };
    await db.tags.put(updated);
    return updated;
  } catch (error) {
    console.error(`Failed to update tag ${id}:`, error);
    return null;
  }
}

export async function deleteTag(id: string): Promise<boolean> {
  try {
    const existing = await db.tags.get(id);
    if (!existing) return false;

    await db.promptTags.where('tagId').equals(id).delete();
    await db.tags.delete(id);
    return true;
  } catch (error) {
    console.error(`Failed to delete tag ${id}:`, error);
    return false;
  }
}

export async function getTagsForPrompt(promptId: string): Promise<Tag[]> {
  try {
    const promptTags = await db.promptTags.where('promptId').equals(promptId).toArray();
    const tagIds = promptTags.map((pt) => pt.tagId);
    const tags = await db.tags.where('id').anyOf(tagIds).toArray();
    return tags;
  } catch (error) {
    console.error(`Failed to get tags for prompt ${promptId}:`, error);
    return [];
  }
}

export async function addTagToPrompt(promptId: string, tagId: string): Promise<PromptTag> {
  try {
    const promptTag: PromptTag = { promptId, tagId };
    await db.promptTags.add(promptTag);
    return promptTag;
  } catch (error) {
    throw new Error(`Failed to add tag ${tagId} to prompt ${promptId}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function removeTagFromPrompt(promptId: string, tagId: string): Promise<boolean> {
  try {
    const deleted = await db.promptTags
      .where('[promptId+tagId]')
      .equals([promptId, tagId])
      .delete();
    return deleted > 0;
  } catch (error) {
    console.error(`Failed to remove tag ${tagId} from prompt ${promptId}:`, error);
    return false;
  }
}
