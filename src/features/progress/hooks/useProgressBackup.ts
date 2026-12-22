'use client';

import { useMemo, useState, type ChangeEvent } from 'react';
import type { ImportMode, ImportPreview } from '@/types/progress';
import { FutureSchemaVersionError, previewProgressImport } from '../store/progress-import';
import { useProgress } from './useProgress';

interface UseProgressBackupOptions {
  validQuestionIds: string[];
  invalidFileMessage: string;
  futureVersionMessage: string;
  importSuccessMessage: string;
}

export function useProgressBackup({
  validQuestionIds,
  invalidFileMessage,
  futureVersionMessage,
  importSuccessMessage,
}: UseProgressBackupOptions) {
  const { snapshot, buildExportJson, applyImportSnapshot, pruneArchivedProgress } = useProgress();
  const [mode, setMode] = useState<ImportMode>('merge');
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const validIdSet = useMemo(() => new Set(validQuestionIds), [validQuestionIds]);
  const archivedLocalCount = useMemo(() => {
    const ids = new Set([
      ...Object.keys(snapshot.learned),
      ...Object.keys(snapshot.leitnerBoxes),
      ...Object.keys(snapshot.bookmarks),
    ]);
    let count = 0;
    for (const id of ids) {
      if (!validIdSet.has(id)) count += 1;
    }
    return count;
  }, [snapshot.bookmarks, snapshot.learned, snapshot.leitnerBoxes, validIdSet]);

  function handleExport() {
    const json = buildExportJson();
    const dateStamp = new Date().toISOString().slice(0, 10);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-qa-progress-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setErrorMsg(null);
    setStatusMsg(null);
    setPreview(null);
    setConfirmReplace(false);
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const nextPreview = previewProgressImport(snapshot, parsed, validIdSet);
      setPreview(nextPreview);
    } catch (err) {
      if (err instanceof FutureSchemaVersionError) {
        setErrorMsg(futureVersionMessage);
      } else {
        setErrorMsg(invalidFileMessage);
      }
    }
  }

  function handleModeChange(nextMode: ImportMode) {
    setMode(nextMode);
    if (nextMode === 'merge') {
      setConfirmReplace(false);
    }
  }

  function handleApply() {
    if (!preview) return;
    if (mode === 'replace' && !confirmReplace) return;
    applyImportSnapshot(preview.normalizedSnapshot, mode);
    setPreview(null);
    setConfirmReplace(false);
    setStatusMsg(importSuccessMessage);
  }

  function handlePrune() {
    pruneArchivedProgress(validIdSet);
  }

  return {
    mode,
    confirmReplace,
    preview,
    errorMsg,
    statusMsg,
    archivedLocalCount,
    setConfirmReplace,
    handleExport,
    handleFileChange,
    handleModeChange,
    handleApply,
    handlePrune,
  };
}
