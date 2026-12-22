'use client';

import { ModalDialog } from '@/components/ui/ModalDialog';
import { useProgressBackup } from '../hooks/useProgressBackup';
import { BackupPreviewPanel, type BackupPreviewLabels } from './BackupPreviewPanel';

export interface BackupModalLabels extends BackupPreviewLabels {
  exportJson: string;
  importJson: string;
  pruneArchived: string;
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
  const {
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
  } = useProgressBackup({
    validQuestionIds,
    invalidFileMessage: labels.invalidFile,
    futureVersionMessage: labels.futureVersionError,
    importSuccessMessage: labels.importSuccess,
  });

  return (
    <ModalDialog open onClose={onClose} ariaLabelledBy="backup-modal-title" placement="center">
      <div className="w-full rounded-lg border border-(--border-strong) bg-(--surface) p-6 shadow-xl">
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
                onClick={handlePrune}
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
            <BackupPreviewPanel
              preview={preview}
              mode={mode}
              confirmReplace={confirmReplace}
              labels={labels}
              onModeChange={handleModeChange}
              onConfirmReplaceChange={setConfirmReplace}
              onApply={handleApply}
            />
          ) : null}
        </div>
      </div>
    </ModalDialog>
  );
}
