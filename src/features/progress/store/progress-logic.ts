import {
  CURRENT_PROGRESS_SCHEMA_VERSION,
  ProgressExportSchema,
  type LeitnerBox,
  type ProgressExport,
} from '@/schemas/progress-export.schema';
import type { ImportPreview, ProgressSnapshot } from '@/types/progress';

export const LEITNER_MIN_BOX: LeitnerBox = 0;
export const LEITNER_MASTERED_BOX: LeitnerBox = 3;

export class FutureSchemaVersionError extends Error {
  constructor(foundVersion: number) {
    super(`Unsupported future progress schemaVersion: ${foundVersion}`);
    this.name = 'FutureSchemaVersionError';
  }
}

export function createEmptySnapshot(): ProgressSnapshot {
  return { learned: {}, leitnerBoxes: {} };
}

function clampBox(value: number | undefined): LeitnerBox {
  if (value === 1 || value === 2 || value === 3) return value;
  return LEITNER_MIN_BOX;
}

/**
 * Validates and migrates raw parsed backup JSON before normalization.
 */
export function migrateProgressPayload(raw: unknown): ProgressExport {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('Progress payload must be a JSON object.');
  }
  const version = (raw as { schemaVersion?: unknown }).schemaVersion;
  if (typeof version === 'number' && version > CURRENT_PROGRESS_SCHEMA_VERSION) {
    throw new FutureSchemaVersionError(version);
  }
  return ProgressExportSchema.parse(raw);
}

/**
 * Enforces canonical invariant non-destructively (Blueprint §6.2):
 *   learned[id] === true  <=>  leitnerBoxes[id] === 3
 */
export function normalizeProgressSnapshot(raw: ProgressSnapshot): {
  snapshot: ProgressSnapshot;
  normalizedCount: number;
} {
  const allIds = new Set([...Object.keys(raw.learned), ...Object.keys(raw.leitnerBoxes)]);
  const learned: Record<string, boolean> = {};
  const leitnerBoxes: Record<string, LeitnerBox> = {};
  let normalizedCount = 0;

  for (const id of allIds) {
    const rawLearned = raw.learned[id];
    const rawBox = raw.leitnerBoxes[id];

    if (rawLearned === true && (rawBox === undefined || rawBox < LEITNER_MASTERED_BOX)) {
      learned[id] = true;
      leitnerBoxes[id] = LEITNER_MASTERED_BOX;
      normalizedCount += 1;
    } else if (rawBox === LEITNER_MASTERED_BOX && rawLearned !== true) {
      learned[id] = true;
      leitnerBoxes[id] = LEITNER_MASTERED_BOX;
      normalizedCount += 1;
    } else if (rawLearned === true && rawBox === LEITNER_MASTERED_BOX) {
      learned[id] = true;
      leitnerBoxes[id] = LEITNER_MASTERED_BOX;
    } else if (rawBox !== undefined && rawBox > LEITNER_MIN_BOX) {
      learned[id] = false;
      leitnerBoxes[id] = clampBox(rawBox);
    } else if (rawLearned === false) {
      learned[id] = false;
      leitnerBoxes[id] = LEITNER_MIN_BOX;
    }
  }

  return { snapshot: { learned, leitnerBoxes }, normalizedCount };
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
  });

  const importedIds = new Set([
    ...Object.keys(normalizedImported.learned),
    ...Object.keys(normalizedImported.leitnerBoxes),
  ]);

  const archivedIds: string[] = [];
  let validCount = 0;
  let newlyLearnedCount = 0;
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
  }

  return {
    validCount,
    newlyLearnedCount,
    boxUpgradeCount,
    normalizedCount,
    archivedIds,
    normalizedSnapshot: normalizedImported,
  };
}

export function mergeProgressSnapshots(
  local: ProgressSnapshot,
  imported: ProgressSnapshot,
): ProgressSnapshot {
  const { snapshot: normLocal } = normalizeProgressSnapshot(local);
  const { snapshot: normImported } = normalizeProgressSnapshot(imported);
  const allIds = new Set([
    ...Object.keys(normLocal.learned),
    ...Object.keys(normLocal.leitnerBoxes),
    ...Object.keys(normImported.learned),
    ...Object.keys(normImported.leitnerBoxes),
  ]);

  const learned: Record<string, boolean> = {};
  const leitnerBoxes: Record<string, LeitnerBox> = {};

  for (const id of allIds) {
    const localBox = normLocal.leitnerBoxes[id] ?? LEITNER_MIN_BOX;
    const importedBox = normImported.leitnerBoxes[id] ?? LEITNER_MIN_BOX;
    const mergedBox = Math.max(localBox, importedBox) as LeitnerBox;
    const mergedLearned = mergedBox === LEITNER_MASTERED_BOX;
    if (mergedLearned || mergedBox > LEITNER_MIN_BOX) {
      learned[id] = mergedLearned;
      leitnerBoxes[id] = mergedBox;
    }
  }

  return { learned, leitnerBoxes };
}

export function replaceProgressSnapshot(imported: ProgressSnapshot): ProgressSnapshot {
  return normalizeProgressSnapshot(imported).snapshot;
}

export function pruneArchivedIds(
  snapshot: ProgressSnapshot,
  validIds: Set<string>,
): ProgressSnapshot {
  const learned: Record<string, boolean> = {};
  const leitnerBoxes: Record<string, LeitnerBox> = {};

  for (const [id, val] of Object.entries(snapshot.learned)) {
    if (validIds.has(id)) learned[id] = val;
  }
  for (const [id, val] of Object.entries(snapshot.leitnerBoxes)) {
    if (validIds.has(id)) leitnerBoxes[id] = val;
  }
  return { learned, leitnerBoxes };
}
