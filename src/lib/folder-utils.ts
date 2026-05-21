import type { Folder, FolderTree, Prompt } from "@/types";

// Convert flat folder list to tree structure
export function buildFolderTree(folders: Folder[]): FolderTree[] {
  const folderMap = new Map<string, FolderTree>();
  const roots: FolderTree[] = [];

  // Create tree nodes for all folders
  for (const folder of folders) {
    folderMap.set(folder.id, { ...folder, children: [] });
  }

  // Build parent-child relationships
  for (const folder of folders) {
    const node = folderMap.get(folder.id)!;
    if (folder.parentId && folderMap.has(folder.parentId)) {
      folderMap.get(folder.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  // Sort children recursively
  const sortTree = (nodes: FolderTree[]): FolderTree[] => {
    return nodes
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
      .map((node) => ({
        ...node,
        children: sortTree(node.children),
      }));
  };

  return sortTree(roots);
}

// Convert tree back to flat list
export function flattenFolderTree(tree: FolderTree[]): Folder[] {
  const result: Folder[] = [];

  const traverse = (nodes: FolderTree[]) => {
    for (const node of nodes) {
      const { children, ...folder } = node;
      result.push(folder);
      traverse(children);
    }
  };

  traverse(tree);
  return result;
}

// Get path from root to folder
export function getFolderPath(folders: Folder[], folderId: string): Folder[] {
  const folderMap = new Map<string, Folder>();
  for (const folder of folders) {
    folderMap.set(folder.id, folder);
  }

  const path: Folder[] = [];
  let currentId: string | null = folderId;

  while (currentId) {
    const folder = folderMap.get(currentId);
    if (!folder) break;
    path.unshift(folder);
    currentId = folder.parentId;
  }

  return path;
}

// Get all descendant folder IDs
export function getDescendantIds(folders: Folder[], folderId: string): string[] {
  const childrenMap = new Map<string, string[]>();
  for (const folder of folders) {
    if (folder.parentId) {
      const children = childrenMap.get(folder.parentId) || [];
      children.push(folder.id);
      childrenMap.set(folder.parentId, children);
    }
  }

  const result: string[] = [];
  const queue: string[] = [folderId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const children = childrenMap.get(currentId) || [];
    for (const childId of children) {
      result.push(childId);
      queue.push(childId);
    }
  }

  return result;
}

// Sort folders by sortOrder then name
export function sortFolders(folders: Folder[]): Folder[] {
  return [...folders].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.name.localeCompare(b.name);
  });
}

// Count prompts in folder including subfolders
export function getPromptCountByFolder(
  prompts: Prompt[],
  folderId: string,
  allFolders: Folder[]
): number {
  const descendantIds = getDescendantIds(allFolders, folderId);
  const folderIds = [folderId, ...descendantIds];
  return prompts.filter((p) => p.folderId && folderIds.includes(p.folderId)).length;
}
