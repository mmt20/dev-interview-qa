import { ProgressExportSchema, ProgressExportV1Schema } from '@/schemas/progress-export.schema';
import {
  CURRENT_PROGRESS_SCHEMA_VERSION,
  type ImportPreview,
  type ProgressExport,
  type ProgressSnapshot,
} from '@/types/progress';
import { LEITNER_MIN_BOX, normalizeProgressSnapshot } from './progress-logic';

export class FutureSchemaVersionError extends Error {
  constructor(foundVersion: number) {
    super(`Unsupported future progress schemaVersion: ${foundVersion}`);
    this.name = 'FutureSchemaVersionError';
  }
}

/**
 * Strict Zod validation and migration (v1 -> v2) for untrusted user-imported backup JSON.
 * Kept separate from progress-store.ts so Zod stays strictly inside the lazy BackupModal chunk.
 */
export function migrateProgressPayload(raw: unknown): ProgressExport {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('Progress payload must be a JSON object.');
  }
  const version = (raw as { schemaVersion?: unknown }).schemaVersion;
  if (typeof version === 'number' && version > CURRENT_PROGRESS_SCHEMA_VERSION) {
    throw new FutureSchemaVersionError(version);
  }
  if (version === 1) {
    const v1 = ProgressExportV1Schema.parse(raw);
    return {
      schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
      exportedAt: v1.exportedAt,
      learned: v1.learned,
      leitnerBoxes: v1.leitnerBoxes,
      bookmarks: {},
    };
  }
  return ProgressExportSchema.parse(raw);
}

export function previewProgressImport(
  local: ProgressSnapshot,
  rawImported: unknown,
  validIds: Set<string>,
): ImportPreview {
  const migrated = migrateProgressPayload(rawImported);
  const { snapshot: normalizedLocal } = normalizeProgressSnapshot(local);
  const { snapshot: normalizedImported, normalizedCount } = normalizeProgressSnapshot({
    learned: migrated.learned,
    leitnerBoxes: migrated.leitnerBoxes,
    bookmarks: migrated.bookmarks,
  });

  const importedIds = new Set([
    ...Object.keys(normalizedImported.learned),
    ...Object.keys(normalizedImported.leitnerBoxes),
    ...Object.keys(normalizedImported.bookmarks),
  ]);

  const archivedIds: string[] = [];
  let validCount = 0;
  let newlyLearnedCount = 0;
  let newlyBookmarkedCount = 0;
  let boxUpgradeCount = 0;

  for (const id of importedIds) {
    if (!validIds.has(id)) {
      archivedIds.push(id);
      continue;
    }
    validCount += 1;
    const localBox = normalizedLocal.leitnerBoxes[id] ?? LEITNER_MIN_BOX;
    const importedBox = normalizedImported.leitnerBoxes[id] ?? LEITNER_MIN_BOX;
    if (importedBox > localBox) {
      boxUpgradeCount += 1;
    }
    if (normalizedImported.learned[id] === true && normalizedLocal.learned[id] !== true) {
      newlyLearnedCount += 1;
    }
    if (normalizedImported.bookmarks[id] === true && normalizedLocal.bookmarks[id] !== true) {
      newlyBookmarkedCount += 1;
    }
  }

  return {
    validCount,
    newlyLearnedCount,
    newlyBookmarkedCount,
    boxUpgradeCount,
    normalizedCount,
    archivedIds,
    normalizedSnapshot: normalizedImported,
  };
}
