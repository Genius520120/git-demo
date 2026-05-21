import { z } from 'zod';

export const promptSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(1, 'Content is required'),
  folderId: z.string().nullable(),
  isFavorite: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const promptCreateSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(1, 'Content is required'),
  folderId: z.string().nullable().optional(),
  isFavorite: z.boolean().optional(),
});

export const promptUpdateSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  content: z.string().min(1, 'Content is required').optional(),
  folderId: z.string().nullable().optional(),
  isFavorite: z.boolean().optional(),
});

export const folderSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Name is required'),
  parentId: z.string().nullable(),
  icon: z.string(),
  color: z.string(),
  sortOrder: z.number(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const folderCreateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  parentId: z.string().nullable().optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
});

export const folderUpdateSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  parentId: z.string().nullable().optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
  sortOrder: z.number().optional(),
});

export const tagCreateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  color: z.string().min(1, 'Color is required'),
});

export const tagSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Name is required'),
  color: z.string(),
  createdAt: z.date(),
});

export const promptTagSchema = z.object({
  promptId: z.string(),
  tagId: z.string(),
});
