import { db } from '@/lib/db';
import type { UsageRecord, UsageAction } from '@/types';

export async function recordUsage(promptId: string, action: UsageAction): Promise<UsageRecord> {
  try {
    const record: UsageRecord = {
      id: crypto.randomUUID(),
      promptId,
      action,
      timestamp: new Date(),
    };
    await db.usageHistory.add(record);
    return record;
  } catch (error) {
    throw new Error(`Failed to record usage: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function getRecentPromptIds(limit: number = 10): Promise<string[]> {
  try {
    const records = await db.usageHistory
      .orderBy('timestamp')
      .reverse()
      .toArray();

    const seen = new Set<string>();
    const result: string[] = [];
    for (const record of records) {
      if (!seen.has(record.promptId)) {
        seen.add(record.promptId);
        result.push(record.promptId);
        if (result.length >= limit) break;
      }
    }
    return result;
  } catch (error) {
    console.error('Failed to get recent prompts:', error);
    return [];
  }
}

export async function getFrequentPromptIds(limit: number = 10): Promise<string[]> {
  try {
    const records = await db.usageHistory.toArray();

    const countMap = new Map<string, number>();
    for (const record of records) {
      countMap.set(record.promptId, (countMap.get(record.promptId) || 0) + 1);
    }

    return [...countMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([id]) => id);
  } catch (error) {
    console.error('Failed to get frequent prompts:', error);
    return [];
  }
}
