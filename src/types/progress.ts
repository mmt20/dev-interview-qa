export const CURRENT_PROGRESS_SCHEMA_VERSION = 2;
export const PROGRESS_STORAGE_KEY = 'interview-qa:progress:v2';
export const LEGACY_PROGRESS_STORAGE_KEY = 'interview-qa:progress:v1';

export type LeitnerBox = 0 | 1 | 2 | 3;

export interface ProgressExport {
  schemaVersion: typeof CURRENT_PROGRESS_SCHEMA_VERSION;
  exportedAt: string;
  learned: Record<string, boolean>;
  leitnerBoxes: Record<string, LeitnerBox>;
  bookmarks: Record<string, boolean>;
}

export interface ProgressSnapshot {
  learned: Record<string, boolean>;
  leitnerBoxes: Record<string, LeitnerBox>;
  bookmarks: Record<string, boolean>;
}

export type ImportMode = 'merge' | 'replace';

export interface ImportPreview {
  validCount: number;
  newlyLearnedCount: number;
  newlyBookmarkedCount: number;
  boxUpgradeCount: number;
  normalizedCount: number;
  archivedIds: string[];
  normalizedSnapshot: ProgressSnapshot;
}

export interface ImportApplyResult {
  snapshot: ProgressSnapshot;
  normalizedCount: number;
}
