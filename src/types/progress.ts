export const CURRENT_PROGRESS_SCHEMA_VERSION = 1;
export const PROGRESS_STORAGE_KEY = 'interview-qa:progress:v1';

export type LeitnerBox = 0 | 1 | 2 | 3;

export interface ProgressExport {
  schemaVersion: typeof CURRENT_PROGRESS_SCHEMA_VERSION;
  exportedAt: string;
  learned: Record<string, boolean>;
  leitnerBoxes: Record<string, LeitnerBox>;
}

export interface ProgressSnapshot {
  learned: Record<string, boolean>;
  leitnerBoxes: Record<string, LeitnerBox>;
}

export type ImportMode = 'merge' | 'replace';

export interface ImportPreview {
  validCount: number;
  newlyLearnedCount: number;
  boxUpgradeCount: number;
  normalizedCount: number;
  archivedIds: string[];
  normalizedSnapshot: ProgressSnapshot;
}

export interface ImportApplyResult {
  snapshot: ProgressSnapshot;
  normalizedCount: number;
}
