export interface Prompt {
  id: string;
  title: string;
  content: string;
  folderId: string | null;
  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PromptCreateInput {
  title: string;
  content: string;
  folderId?: string | null;
  isFavorite?: boolean;
}

export interface PromptUpdateInput {
  title?: string;
  content?: string;
  folderId?: string | null;
  isFavorite?: boolean;
}
