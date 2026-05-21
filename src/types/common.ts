export type SortField = 'name' | 'createdAt' | 'updatedAt' | 'relevance';
export type SortDirection = 'asc' | 'desc';

export interface SortOption {
  field: SortField;
  direction: SortDirection;
  label: string;
}

export type ViewMode = 'list' | 'grid';

export interface SearchResult {
  promptId: string;
  title: string;
  contentSnippet: string;
  matchCount: number;
  folderPath: string[];
}

export type UsageAction = 'view' | 'copy' | 'edit';

export interface UsageRecord {
  id: string;
  promptId: string;
  action: UsageAction;
  timestamp: Date;
}

export const SORT_OPTIONS: SortOption[] = [
  { field: 'name', direction: 'asc', label: 'Name (A to Z)' },
  { field: 'name', direction: 'desc', label: 'Name (Z to A)' },
  { field: 'createdAt', direction: 'desc', label: 'Date Created (Newest)' },
  { field: 'createdAt', direction: 'asc', label: 'Date Created (Oldest)' },
  { field: 'updatedAt', direction: 'desc', label: 'Date Modified (Newest)' },
  { field: 'updatedAt', direction: 'asc', label: 'Date Modified (Oldest)' },
  { field: 'relevance', direction: 'desc', label: 'Relevance' },
];

export const DEFAULT_SORT: SortOption = { field: 'updatedAt', direction: 'desc', label: 'Date Modified (Newest)' };
