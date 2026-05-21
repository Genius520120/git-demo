export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  icon: string;
  color: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface FolderTree extends Folder {
  children: FolderTree[];
}

export interface FolderCreateInput {
  name: string;
  parentId?: string | null;
  icon?: string;
  color?: string;
}

export interface FolderUpdateInput {
  name?: string;
  parentId?: string | null;
  icon?: string;
  color?: string;
  sortOrder?: number;
}
