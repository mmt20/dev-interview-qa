'use client';

import { useEffect, useState, type ChangeEvent } from 'react';
import type { ImportMode, ImportPreview } from '@/types/progress';
import { useProgress } from '../hooks/useProgress';
import { FutureSchemaVersionError, previewProgressImport } from '../store/progress-logic';

export interface BackupModalLabels {
  exportJson: string;
  importJson: string;
  mergeMode: string;
  replaceMode: string;
  replaceConfirm: string;
  applyImport: string;
  pruneArchived: string;
  previewTitle: string;
  validIdsLabel: string;
  newlyLearnedLabel: string;
  boxUpgradesLabel: string;
  normalizedLabel: string;
  archivedLabel: string;
  invalidFile: string;
  futureVersionError: string;
  close: string;
  importSuccess: string;
}

interface BackupModalProps {
  title: string;
  validQuestionIds: string[];
  labels: BackupModalLabels;
  onClose: () => void;
}

export default function BackupModal({
  title,
  validQuestionIds,
  labels,
  onClose,
}: BackupModalProps) {
  const { snapshot, buildExportJson, applyImportSnapshot, pruneArchivedProgress } = useProgress();
  const [mode, setMode] = useState<ImportMode>('merge');
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const validIdSet = new Set(validQuestionIds);
  const archivedLocalCount = Object.keys(snapshot.learned).filter(
    (id) => !validIdSet.has(id),
  ).length;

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
      const nextPreview = previewProgressImport(snapshot, parsed, new Set(validQuestionIds));
      setPreview(nextPreview);
    } catch (err) {
      if (err instanceof FutureSchemaVersionError) {
        setErrorMsg(labels.futureVersionError);
      } else {
        setErrorMsg(labels.invalidFile);
      }
    }
  }

  function handleApply() {
    if (!preview) return;
    if (mode === 'replace' && !confirmReplace) return;
    applyImportSnapshot(preview.normalizedSnapshot, mode);
    setPreview(null);
    setConfirmReplace(false);
    setStatusMsg(labels.importSuccess);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-lg border border-(--border-strong) bg-(--surface) p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4 border-b border-(--border) pb-3">
          <h2 id="backup-modal-title" className="text-base font-semibold text-(--ink)">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md border border-(--border) px-2.5 py-1 text-xs text-(--muted) hover:text-(--ink)"
          >
            {labels.close}
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="cursor-pointer rounded-md bg-(--btn-active-bg) px-3 py-1.5 text-xs font-medium text-(--btn-active-ink) hover:opacity-90"
            >
              {labels.exportJson}
            </button>
            <label className="cursor-pointer rounded-md border border-(--border-strong) px-3 py-1.5 text-xs font-medium text-(--ink) hover:bg-(--surface-hover)">
              {labels.importJson}
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            {archivedLocalCount > 0 ? (
              <button
                type="button"
                onClick={() => pruneArchivedProgress(new Set(validQuestionIds))}
                className="cursor-pointer rounded-md border border-(--border) px-3 py-1.5 text-xs text-(--muted) hover:text-(--ink)"
              >
                {labels.pruneArchived} ({archivedLocalCount})
              </button>
            ) : null}
          </div>

          {errorMsg ? (
            <p
              role="alert"
              className="rounded-md border border-(--border-strong) p-3 text-xs text-(--ink)"
            >
              {errorMsg}
            </p>
          ) : null}

          {statusMsg ? (
            <p
              role="status"
              className="rounded-md border border-(--accent)/40 p-3 text-xs text-(--accent)"
            >
              {statusMsg}
            </p>
          ) : null}

          {preview ? (
            <div className="space-y-3 rounded-md border border-(--border) bg-(--bg) p-4 text-xs">
              <p className="font-semibold text-(--ink)">{labels.previewTitle}</p>
              <dl className="grid grid-cols-2 gap-2 text-(--muted)">
                <div>
                  <dt>{labels.validIdsLabel}</dt>
                  <dd className="font-mono text-(--ink)">{preview.validCount}</dd>
                </div>
                <div>
                  <dt>{labels.newlyLearnedLabel}</dt>
                  <dd className="font-mono text-(--ink)">{preview.newlyLearnedCount}</dd>
                </div>
                <div>
                  <dt>{labels.boxUpgradesLabel}</dt>
                  <dd className="font-mono text-(--ink)">{preview.boxUpgradeCount}</dd>
                </div>
                <div>
                  <dt>{labels.normalizedLabel}</dt>
                  <dd className="font-mono text-(--ink)">{preview.normalizedCount}</dd>
                </div>
                <div>
                  <dt>{labels.archivedLabel}</dt>
                  <dd className="font-mono text-(--ink)">{preview.archivedIds.length}</dd>
                </div>
              </dl>

              <fieldset className="space-y-2 border-t border-(--border) pt-3">
                <label className="flex cursor-pointer items-center gap-2 text-(--ink)">
                  <input
                    type="radio"
                    name="import-mode"
                    checked={mode === 'merge'}
                    onChange={() => {
                      setMode('merge');
                      setConfirmReplace(false);
                    }}
                  />
                  <span>{labels.mergeMode}</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-(--ink)">
                  <input
                    type="radio"
                    name="import-mode"
                    checked={mode === 'replace'}
                    onChange={() => setMode('replace')}
                  />
                  <span>{labels.replaceMode}</span>
                </label>
              </fieldset>

              {mode === 'replace' ? (
                <label className="flex cursor-pointer items-center gap-2 text-(--ink-secondary)">
                  <input
                    type="checkbox"
                    checked={confirmReplace}
                    onChange={(e) => setConfirmReplace(e.target.checked)}
                  />
                  <span>{labels.replaceConfirm}</span>
                </label>
              ) : null}

              <button
                type="button"
                disabled={mode === 'replace' && !confirmReplace}
                onClick={handleApply}
                className="cursor-pointer rounded-md bg-(--btn-active-bg) px-3 py-1.5 text-xs font-medium text-(--btn-active-ink) disabled:cursor-not-allowed disabled:opacity-40"
              >
                {labels.applyImport}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
