import { db } from '@/lib/db';
import type { Folder, FolderTree, FolderCreateInput, FolderUpdateInput } from '@/types';

export async function getAllFolders(): Promise<Folder[]> {
  try {
    return await db.folders.toArray();
  } catch (error) {
    console.error('Failed to get all folders:', error);
    return [];
  }
}

export async function getFolderById(id: string): Promise<Folder | undefined> {
  try {
    return await db.folders.get(id);
  } catch (error) {
    console.error(`Failed to get folder with id ${id}:`, error);
    return undefined;
  }
}

export async function createFolder(input: FolderCreateInput): Promise<Folder> {
  try {
    const now = new Date();
    const allFolders = await db.folders.toArray();
    const maxSortOrder = allFolders.length > 0
      ? Math.max(...allFolders.map((f) => f.sortOrder))
      : -1;

    const folder: Folder = {
      id: crypto.randomUUID(),
      name: input.name,
      parentId: input.parentId ?? null,
      icon: input.icon ?? '📁',
      color: input.color ?? '#6B7280',
      sortOrder: maxSortOrder + 1,
      createdAt: now,
      updatedAt: now,
    };
    await db.folders.add(folder);
    return folder;
  } catch (error) {
    throw new Error(`Failed to create folder: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function updateFolder(id: string, input: FolderUpdateInput): Promise<Folder | null> {
  try {
    const existing = await db.folders.get(id);
    if (!existing) return null;

    const updated: Folder = {
      ...existing,
      ...input,
      updatedAt: new Date(),
    };
    await db.folders.put(updated);
    return updated;
  } catch (error) {
    console.error(`Failed to update folder ${id}:`, error);
    return null;
  }
}

export async function deleteFolder(id: string): Promise<boolean> {
  try {
    const childFolders = await db.folders.where('parentId').equals(id).toArray();
    for (const child of childFolders) {
      await deleteFolder(child.id);
    }

    await db.prompts
      .where('folderId')
      .equals(id)
      .modify({ folderId: null });

    await db.folders.delete(id);
    return true;
  } catch (error) {
    console.error(`Failed to delete folder ${id}:`, error);
    return false;
  }
}

export async function getFolderTree(): Promise<FolderTree[]> {
  try {
    const allFolders = await db.folders.toArray();
    return buildFolderTree(allFolders, null);
  } catch (error) {
    console.error('Failed to get folder tree:', error);
    return [];
  }
}

function buildFolderTree(folders: Folder[], parentId: string | null): FolderTree[] {
  return folders
    .filter((folder) => folder.parentId === parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((folder) => ({
      ...folder,
      children: buildFolderTree(folders, folder.id),
    }));
}
