import { db } from '@/lib/db';
import type { Prompt, PromptCreateInput, PromptUpdateInput } from '@/types';

export async function getAllPrompts(): Promise<Prompt[]> {
  try {
    return await db.prompts.toArray();
  } catch (error) {
    console.error('Failed to get all prompts:', error);
    return [];
  }
}

export async function getPromptById(id: string): Promise<Prompt | undefined> {
  try {
    return await db.prompts.get(id);
  } catch (error) {
    console.error(`Failed to get prompt with id ${id}:`, error);
    return undefined;
  }
}

export async function getPromptsByFolder(folderId: string): Promise<Prompt[]> {
  try {
    return await db.prompts.where('folderId').equals(folderId).toArray();
  } catch (error) {
    console.error(`Failed to get prompts for folder ${folderId}:`, error);
    return [];
  }
}

export async function createPrompt(input: PromptCreateInput): Promise<Prompt> {
  try {
    const now = new Date();
    const prompt: Prompt = {
      id: crypto.randomUUID(),
      title: input.title,
      content: input.content,
      folderId: input.folderId ?? null,
      isFavorite: input.isFavorite ?? false,
      createdAt: now,
      updatedAt: now,
    };
    await db.prompts.add(prompt);
    return prompt;
  } catch (error) {
    throw new Error(`Failed to create prompt: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function updatePrompt(id: string, input: PromptUpdateInput): Promise<Prompt | null> {
  try {
    const existing = await db.prompts.get(id);
    if (!existing) return null;

    const updated: Prompt = {
      ...existing,
      ...input,
      updatedAt: new Date(),
    };
    await db.prompts.put(updated);
    return updated;
  } catch (error) {
    console.error(`Failed to update prompt ${id}:`, error);
    return null;
  }
}

export async function deletePrompt(id: string): Promise<boolean> {
  try {
    const existing = await db.prompts.get(id);
    if (!existing) return false;

    await db.promptTags.where('promptId').equals(id).delete();
    await db.prompts.delete(id);
    return true;
  } catch (error) {
    console.error(`Failed to delete prompt ${id}:`, error);
    return false;
  }
}

export async function searchPrompts(query: string): Promise<Prompt[]> {
  try {
    const lowerQuery = query.toLowerCase();
    const allPrompts = await db.prompts.toArray();
    return allPrompts.filter(
      (prompt) =>
        prompt.title.toLowerCase().includes(lowerQuery) ||
        prompt.content.toLowerCase().includes(lowerQuery)
    );
  } catch (error) {
    console.error('Failed to search prompts:', error);
    return [];
  }
}

export async function getFavoritePrompts(): Promise<Prompt[]> {
  try {
    return await db.prompts.where('isFavorite').equals(1).toArray();
  } catch (error) {
    console.error('Failed to get favorite prompts:', error);
    return [];
  }
}
