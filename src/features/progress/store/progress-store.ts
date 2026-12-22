import {
  CURRENT_PROGRESS_SCHEMA_VERSION,
  PROGRESS_STORAGE_KEY,
  type LeitnerBox,
  type ProgressExport,
} from '@/schemas/progress-export.schema';
import type { ImportMode, ProgressSnapshot } from '@/types/progress';
import {
  createEmptySnapshot,
  LEITNER_MASTERED_BOX,
  LEITNER_MIN_BOX,
  mergeProgressSnapshots,
  migrateProgressPayload,
  normalizeProgressSnapshot,
  pruneArchivedIds,
  replaceProgressSnapshot,
} from './progress-logic';

const SERVER_SNAPSHOT: ProgressSnapshot = Object.freeze({
  learned: Object.freeze({}),
  leitnerBoxes: Object.freeze({}),
});

let currentSnapshot: ProgressSnapshot = createEmptySnapshot();
let hydrated = false;
const listeners = new Set<() => void>();

function readFromStorage(): ProgressSnapshot {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptySnapshot();
    const parsed = JSON.parse(raw) as unknown;
    const migrated = migrateProgressPayload(parsed);
    return normalizeProgressSnapshot({
      learned: migrated.learned,
      leitnerBoxes: migrated.leitnerBoxes,
    }).snapshot;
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
  if (event.key !== PROGRESS_STORAGE_KEY && event.key !== null) return;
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
  commit({ learned: nextLearned, leitnerBoxes: nextBoxes });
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
  commit({ learned: nextLearned, leitnerBoxes: nextBoxes });
}

export function buildExportJson(): string {
  ensureHydrated();
  const normalized = normalizeProgressSnapshot(currentSnapshot).snapshot;
  const payload: ProgressExport = {
    schemaVersion: CURRENT_PROGRESS_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    learned: normalized.learned,
    leitnerBoxes: normalized.leitnerBoxes,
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
