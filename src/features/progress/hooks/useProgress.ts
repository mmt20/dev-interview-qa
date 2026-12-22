'use client';

import { useSyncExternalStore } from 'react';
import {
  applyImportSnapshot,
  buildExportJson,
  getProgressServerSnapshot,
  getProgressSnapshot,
  pruneArchivedProgress,
  recordLeitnerBox,
  subscribeProgress,
  toggleBookmark,
  toggleLearned,
} from '../store/progress-store';

export function useProgress() {
  const snapshot = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getProgressServerSnapshot,
  );

  return {
    snapshot,
    learned: snapshot.learned,
    leitnerBoxes: snapshot.leitnerBoxes,
    bookmarks: snapshot.bookmarks,
    toggleLearned,
    toggleBookmark,
    recordLeitnerBox,
    buildExportJson,
    applyImportSnapshot,
    pruneArchivedProgress,
  };
}
