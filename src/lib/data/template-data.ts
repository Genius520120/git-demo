import { db } from '@/lib/db';

export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  content: string;
  category: string;
  isBuiltIn: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TemplateCreateInput {
  name: string;
  description: string;
  content: string;
  category: string;
}

const BUILT_IN_TEMPLATES: Omit<PromptTemplate, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'builtin-code-review',
    name: 'Code Review',
    description: 'Review code for quality, bugs, and best practices',
    content:
      'Please review the following {{language}} code for:\n\n1. Code quality and readability\n2. Potential bugs or issues\n3. Performance considerations\n4. Best practices and design patterns\n\nCode to review:\n```\n{{code}}\n```\n\nPlease provide specific feedback with line references where applicable.',
    category: 'Development',
    isBuiltIn: true,
  },
  {
    id: 'builtin-email-writer',
    name: 'Email Writer',
    description: 'Compose professional emails with customizable tone',
    content:
      'Write a {{tone:select:formal|casual|friendly|professional}} email about:\n\n{{topic}}\n\nKey points to include:\n{{keyPoints:multiline}}\n\nRecipient: {{recipient}}\nSender: {{sender}}',
    category: 'Communication',
    isBuiltIn: true,
  },
  {
    id: 'builtin-blog-post',
    name: 'Blog Post',
    description: 'Create structured blog posts with SEO considerations',
    content:
      'Write a blog post about: {{topic}}\n\nTarget audience: {{audience}}\nTone: {{tone:select:informative|conversational|technical|casual}}\nWord count: approximately {{wordCount:number:800}} words\n\nInclude:\n- An engaging introduction\n- Clear section headings\n- A compelling conclusion with call to action',
    category: 'Writing',
    isBuiltIn: true,
  },
  {
    id: 'builtin-translation',
    name: 'Translation',
    description: 'Translate text between languages with context awareness',
    content:
      'Translate the following text from {{sourceLanguage}} to {{targetLanguage}}.\n\nContext: {{context}}\n\nText to translate:\n{{text:multiline}}\n\nPlease maintain the original tone and style while ensuring natural phrasing in the target language.',
    category: 'Language',
    isBuiltIn: true,
  },
];

export async function getAllTemplates(): Promise<PromptTemplate[]> {
  const customTemplates = await db.table<PromptTemplate>('templates').toArray();
  const now = new Date();
  const builtIn: PromptTemplate[] = BUILT_IN_TEMPLATES.map((t) => ({
    ...t,
    createdAt: now,
    updatedAt: now,
  }));
  return [...builtIn, ...customTemplates];
}

export async function getTemplateById(
  id: string
): Promise<PromptTemplate | undefined> {
  const builtIn = BUILT_IN_TEMPLATES.find((t) => t.id === id);
  if (builtIn) {
    const now = new Date();
    return { ...builtIn, createdAt: now, updatedAt: now };
  }
  return db.table<PromptTemplate>('templates').get(id);
}

export async function createTemplate(
  input: TemplateCreateInput
): Promise<PromptTemplate> {
  const now = new Date();
  const template: PromptTemplate = {
    id: crypto.randomUUID(),
    name: input.name,
    description: input.description,
    content: input.content,
    category: input.category,
    isBuiltIn: false,
    createdAt: now,
    updatedAt: now,
  };
  await db.table('templates').add(template);
  return template;
}

export async function deleteTemplate(id: string): Promise<boolean> {
  const builtIn = BUILT_IN_TEMPLATES.find((t) => t.id === id);
  if (builtIn) return false;
  await db.table('templates').delete(id);
  return true;
}
