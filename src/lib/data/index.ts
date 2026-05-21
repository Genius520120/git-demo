export {
  getAllPrompts,
  getPromptById,
  getPromptsByFolder,
  createPrompt,
  updatePrompt,
  deletePrompt,
  searchPrompts,
  getFavoritePrompts,
} from './prompt-data';

export {
  getAllFolders,
  getFolderById,
  createFolder,
  updateFolder,
  deleteFolder,
  getFolderTree,
} from './folder-data';

export {
  getAllTags,
  getTagByName,
  createTag,
  deleteTag,
  updateTag,
  getTagsForPrompt,
  addTagToPrompt,
  removeTagFromPrompt,
} from './tag-data';

export {
  recordUsage,
  getRecentPromptIds,
  getFrequentPromptIds,
} from './usage-data';

export {
  exportAllAsJson,
  exportPromptsAsCsv,
  importFromJson,
} from './import-export';
export type { DuplicateStrategy } from './import-export';

export {
  createBackup,
  restoreBackup,
  getBackupHistory,
  deleteBackup,
  getBackupData,
  autoBackupOnFirstDailyLoad,
} from './backup';

export {
  getAllTemplates,
  getTemplateById,
  createTemplate,
  deleteTemplate,
} from './template-data';
export type { PromptTemplate, TemplateCreateInput } from './template-data';
