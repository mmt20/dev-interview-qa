import {
  CURRENT_PROGRESS_SCHEMA_VERSION,
  type LeitnerBox,
  type ProgressSnapshot,
} from '@/types/progress';

export const LEITNER_MIN_BOX: LeitnerBox = 0;
export const LEITNER_MASTERED_BOX: LeitnerBox = 3;

const QUESTION_ID_PATTERN = /^(fe|be|do)-[a-z0-9]+-[a-z0-9-]+$/;

export function createEmptySnapshot(): ProgressSnapshot {
  return { learned: {}, leitnerBoxes: {}, bookmarks: {} };
}

function clampBox(value: number | undefined): LeitnerBox {
  if (value === 1 || value === 2 || value === 3) return value;
  return LEITNER_MIN_BOX;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Lightweight Zod-free parser for same-origin localStorage snapshots.
 * Untrusted backup JSON imports still use Zod via progress-import.ts inside the lazy BackupModal.
 */
export function parseStoredProgress(raw: unknown): ProgressSnapshot {
  if (!isRecord(raw)) return createEmptySnapshot();
  const version = raw.schemaVersion;
  if (typeof version === 'number' && version > CURRENT_PROGRESS_SCHEMA_VERSION) {
    return createEmptySnapshot();
  }

  const learned: Record<string, boolean> = {};
  if (isRecord(raw.learned)) {
    for (const [key, value] of Object.entries(raw.learned)) {
      if (QUESTION_ID_PATTERN.test(key) && typeof value === 'boolean') {
        learned[key] = value;
      }
    }
  }

  const leitnerBoxes: Record<string, LeitnerBox> = {};
  if (isRecord(raw.leitnerBoxes)) {
    for (const [key, value] of Object.entries(raw.leitnerBoxes)) {
      if (
        QUESTION_ID_PATTERN.test(key) &&
        (value === 0 || value === 1 || value === 2 || value === 3)
      ) {
        leitnerBoxes[key] = value;
      }
    }
  }

  const bookmarks: Record<string, boolean> = {};
  if (isRecord(raw.bookmarks)) {
    for (const [key, value] of Object.entries(raw.bookmarks)) {
      if (QUESTION_ID_PATTERN.test(key) && value === true) {
        bookmarks[key] = true;
      }
    }
  }

  return normalizeProgressSnapshot({ learned, leitnerBoxes, bookmarks }).snapshot;
}

/**
 * Enforces canonical invariant non-destructively (Blueprint §6.2):
 *   learned[id] === true  <=>  leitnerBoxes[id] === 3
 * Bookmarks are intentionally independent of mastery status.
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

  const bookmarks: Record<string, boolean> = {};
  for (const [id, val] of Object.entries(raw.bookmarks ?? {})) {
    if (val === true) {
      bookmarks[id] = true;
    }
  }

  return { snapshot: { learned, leitnerBoxes, bookmarks }, normalizedCount };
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

  const bookmarks: Record<string, boolean> = {};
  const allBookmarkIds = new Set([
    ...Object.keys(normLocal.bookmarks),
    ...Object.keys(normImported.bookmarks),
  ]);
  for (const id of allBookmarkIds) {
    if (normLocal.bookmarks[id] === true || normImported.bookmarks[id] === true) {
      bookmarks[id] = true;
    }
  }

  return { learned, leitnerBoxes, bookmarks };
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
  const bookmarks: Record<string, boolean> = {};

  for (const [id, val] of Object.entries(snapshot.learned)) {
    if (validIds.has(id)) learned[id] = val;
  }
  for (const [id, val] of Object.entries(snapshot.leitnerBoxes)) {
    if (validIds.has(id)) leitnerBoxes[id] = val;
  }
  for (const [id, val] of Object.entries(snapshot.bookmarks)) {
    if (validIds.has(id) && val === true) bookmarks[id] = true;
  }
  return { learned, leitnerBoxes, bookmarks };
}
