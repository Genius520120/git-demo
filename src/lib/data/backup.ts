import { db } from '@/lib/db';
import type { Prompt, Folder, Tag, PromptTag, UsageRecord } from '@/types';

interface BackupData {
  version: string;
  timestamp: string;
  data: {
    prompts: Prompt[];
    folders: Folder[];
    tags: Tag[];
    promptTags: PromptTag[];
    usageHistory: UsageRecord[];
  };
}

const BACKUP_KEY_PREFIX = 'prompt-library-backup-';
const BACKUP_INDEX_KEY = 'prompt-library-backups-index';

export async function createBackup(): Promise<string> {
  const [prompts, folders, tags, promptTags, usageHistory] = await Promise.all([
    db.prompts.toArray(),
    db.folders.toArray(),
    db.tags.toArray(),
    db.promptTags.toArray(),
    db.usageHistory.toArray(),
  ]);

  const timestamp = new Date().toISOString();
  const backup: BackupData = {
    version: '1.0.0',
    timestamp,
    data: { prompts, folders, tags, promptTags, usageHistory },
  };

  const backupId = `${BACKUP_KEY_PREFIX}${timestamp}`;
  const backupJson = JSON.stringify(backup);

  // Store in localStorage
  localStorage.setItem(backupId, backupJson);

  // Update backup index
  const index = getBackupIndex();
  index.push({ id: backupId, timestamp, size: backupJson.length });
  localStorage.setItem(BACKUP_INDEX_KEY, JSON.stringify(index));

  return backupId;
}

export async function restoreBackup(backupJson: string): Promise<void> {
  let backup: BackupData;
  try {
    backup = JSON.parse(backupJson);
  } catch {
    throw new Error('Invalid backup format');
  }

  if (!backup.version || !backup.data) {
    throw new Error('Invalid backup structure');
  }

  // Clear existing data
  await Promise.all([
    db.prompts.clear(),
    db.folders.clear(),
    db.tags.clear(),
    db.promptTags.clear(),
    db.usageHistory.clear(),
  ]);

  // Restore data
  const { prompts, folders, tags, promptTags, usageHistory } = backup.data;
  await Promise.all([
    db.prompts.bulkAdd(prompts),
    db.folders.bulkAdd(folders),
    db.tags.bulkAdd(tags),
    db.promptTags.bulkAdd(promptTags),
    db.usageHistory.bulkAdd(usageHistory),
  ]);
}

interface BackupMeta {
  id: string;
  timestamp: string;
  size: number;
}

function getBackupIndex(): BackupMeta[] {
  try {
    const raw = localStorage.getItem(BACKUP_INDEX_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getBackupHistory(): BackupMeta[] {
  return getBackupIndex();
}

export function deleteBackup(backupId: string): void {
  localStorage.removeItem(backupId);
  const index = getBackupIndex().filter((b) => b.id !== backupId);
  localStorage.setItem(BACKUP_INDEX_KEY, JSON.stringify(index));
}

export function getBackupData(backupId: string): string | null {
  return localStorage.getItem(backupId);
}

const LAST_BACKUP_KEY = 'prompt-library-last-backup-date';

export async function autoBackupOnFirstDailyLoad(): Promise<string | null> {
  const today = new Date().toISOString().split('T')[0];
  const lastBackup = localStorage.getItem(LAST_BACKUP_KEY);

  if (lastBackup === today) {
    return null;
  }

  const backupId = await createBackup();
  localStorage.setItem(LAST_BACKUP_KEY, today);
  return backupId;
}
