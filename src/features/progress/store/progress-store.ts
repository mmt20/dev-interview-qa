import {
  CURRENT_PROGRESS_SCHEMA_VERSION,
  LEGACY_PROGRESS_STORAGE_KEY,
  PROGRESS_STORAGE_KEY,
  type ImportMode,
  type LeitnerBox,
  type ProgressExport,
  type ProgressSnapshot,
} from '@/types/progress';
import {
  createEmptySnapshot,
  LEITNER_MASTERED_BOX,
  LEITNER_MIN_BOX,
  mergeProgressSnapshots,
  normalizeProgressSnapshot,
  parseStoredProgress,
  pruneArchivedIds,
  replaceProgressSnapshot,
} from './progress-logic';

const SERVER_SNAPSHOT: ProgressSnapshot = Object.freeze({
  learned: Object.freeze({}),
  leitnerBoxes: Object.freeze({}),
  bookmarks: Object.freeze({}),
});

let currentSnapshot: ProgressSnapshot = createEmptySnapshot();
let hydrated = false;
const listeners = new Set<() => void>();

function readFromStorage(): ProgressSnapshot {
  try {
    const rawV2 = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (rawV2) {
      return parseStoredProgress(JSON.parse(rawV2) as unknown);
    }
    const rawV1 = window.localStorage.getItem(LEGACY_PROGRESS_STORAGE_KEY);
    if (rawV1) {
      return parseStoredProgress(JSON.parse(rawV1) as unknown);
    }
    return createEmptySnapshot();
  } catch {
    return createEmptySnapshot();
  }
}

function writeToStorage(snapshot: ProgressSnapshot): void {
  const payload: ProgressExport = {
    schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    learned: snapshot.learned,
    leitnerBoxes: snapshot.leitnerBoxes,
    bookmarks: snapshot.bookmarks,
  };
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota or privacy-mode storage errors.
  }
}

function ensureHydrated(): void {
  if (hydrated || typeof window === 'undefined') return;
  hydrated = true;
  currentSnapshot = readFromStorage();
}

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

function commit(next: ProgressSnapshot): void {
  currentSnapshot = normalizeProgressSnapshot(next).snapshot;
  writeToStorage(currentSnapshot);
  emit();
}

function handleStorageEvent(event: StorageEvent): void {
  if (
    event.key !== PROGRESS_STORAGE_KEY &&
    event.key !== LEGACY_PROGRESS_STORAGE_KEY &&
    event.key !== null
  ) {
    return;
  }
  currentSnapshot = readFromStorage();
  emit();
}

export function subscribeProgress(listener: () => void): () => void {
  ensureHydrated();
  if (listeners.size === 0 && typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorageEvent);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorageEvent);
    }
  };
}

export function getProgressSnapshot(): ProgressSnapshot {
  ensureHydrated();
  return currentSnapshot;
}

export function getProgressServerSnapshot(): ProgressSnapshot {
  return SERVER_SNAPSHOT;
}

export function toggleLearned(id: string): void {
  ensureHydrated();
  const isLearned = currentSnapshot.learned[id] === true;
  const nextLearned = { ...currentSnapshot.learned };
  const nextBoxes = { ...currentSnapshot.leitnerBoxes };

  if (isLearned) {
    nextLearned[id] = false;
    nextBoxes[id] = LEITNER_MIN_BOX;
  } else {
    nextLearned[id] = true;
    nextBoxes[id] = LEITNER_MASTERED_BOX;
  }
  commit({ learned: nextLearned, leitnerBoxes: nextBoxes, bookmarks: currentSnapshot.bookmarks });
}

export function toggleBookmark(id: string): void {
  ensureHydrated();
  const nextBookmarks = { ...currentSnapshot.bookmarks };
  if (nextBookmarks[id] === true) {
    delete nextBookmarks[id];
  } else {
    nextBookmarks[id] = true;
  }
  commit({
    learned: currentSnapshot.learned,
    leitnerBoxes: currentSnapshot.leitnerBoxes,
    bookmarks: nextBookmarks,
  });
}

export function recordLeitnerBox(id: string, box: LeitnerBox): void {
  ensureHydrated();
  const nextLearned = {
    ...currentSnapshot.learned,
    [id]: box === LEITNER_MASTERED_BOX,
  };
  const nextBoxes = {
    ...currentSnapshot.leitnerBoxes,
    [id]: box,
  };
  commit({ learned: nextLearned, leitnerBoxes: nextBoxes, bookmarks: currentSnapshot.bookmarks });
}

export function buildExportJson(): string {
  ensureHydrated();
  const normalized = normalizeProgressSnapshot(currentSnapshot).snapshot;
  const payload: ProgressExport = {
    schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    learned: normalized.learned,
    leitnerBoxes: normalized.leitnerBoxes,
    bookmarks: normalized.bookmarks,
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function applyImportSnapshot(normalizedImported: ProgressSnapshot, mode: ImportMode): void {
  ensureHydrated();
  const next =
    mode === 'replace'
      ? replaceProgressSnapshot(normalizedImported)
      : mergeProgressSnapshots(currentSnapshot, normalizedImported);
  commit(next);
}

export function pruneArchivedProgress(validIds: Set<string>): void {
  ensureHydrated();
  commit(pruneArchivedIds(currentSnapshot, validIds));
}
