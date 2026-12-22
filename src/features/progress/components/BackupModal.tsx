'use client';

import { Button, buttonVariants } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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
    <Dialog open onOpenChange={(nextOpen) => (!nextOpen ? onClose() : undefined)}>
      <DialogContent className="p-6 sm:max-w-lg">
        <DialogHeader className="border-b border-border pb-3">
          <DialogTitle className="text-base font-semibold text-foreground">{title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="default" size="sm" onClick={handleExport}>
              {labels.exportJson}
            </Button>
            <label className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              {labels.importJson}
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            {archivedLocalCount > 0 ? (
              <Button variant="ghost" size="sm" onClick={handlePrune}>
                {labels.pruneArchived} ({archivedLocalCount})
              </Button>
            ) : null}
          </div>

          {errorMsg ? (
            <p
              role="alert"
              className="rounded-md border border-(--border-strong) bg-secondary p-3 text-xs text-foreground"
            >
              {errorMsg}
            </p>
          ) : null}

          {statusMsg ? (
            <p
              role="status"
              className="rounded-md border border-(--brand)/35 bg-(--brand-soft) p-3 text-xs text-brand"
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
      </DialogContent>
    </Dialog>
  );
}
