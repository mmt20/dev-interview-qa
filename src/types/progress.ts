import type { LeitnerBox } from '@/schemas/progress-export.schema';

export type { LeitnerBox, ProgressExport } from '@/schemas/progress-export.schema';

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
