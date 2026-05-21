export interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
}

export interface PromptTag {
  promptId: string;
  tagId: string;
}
