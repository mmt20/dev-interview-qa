'use client';

import type { ImportMode, ImportPreview } from '@/types/progress';

export interface BackupPreviewLabels {
  previewTitle: string;
  validIdsLabel: string;
  newlyLearnedLabel: string;
  boxUpgradesLabel: string;
  normalizedLabel: string;
  archivedLabel: string;
  mergeMode: string;
  replaceMode: string;
  replaceConfirm: string;
  applyImport: string;
}

interface BackupPreviewPanelProps {
  preview: ImportPreview;
  mode: ImportMode;
  confirmReplace: boolean;
  labels: BackupPreviewLabels;
  onModeChange: (mode: ImportMode) => void;
  onConfirmReplaceChange: (checked: boolean) => void;
  onApply: () => void;
}

export function BackupPreviewPanel({
  preview,
  mode,
  confirmReplace,
  labels,
  onModeChange,
  onConfirmReplaceChange,
  onApply,
}: BackupPreviewPanelProps) {
  return (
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
            onChange={() => onModeChange('merge')}
          />
          <span>{labels.mergeMode}</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-(--ink)">
          <input
            type="radio"
            name="import-mode"
            checked={mode === 'replace'}
            onChange={() => onModeChange('replace')}
          />
          <span>{labels.replaceMode}</span>
        </label>
      </fieldset>

      {mode === 'replace' ? (
        <label className="flex cursor-pointer items-center gap-2 text-(--ink-secondary)">
          <input
            type="checkbox"
            checked={confirmReplace}
            onChange={(e) => onConfirmReplaceChange(e.target.checked)}
          />
          <span>{labels.replaceConfirm}</span>
        </label>
      ) : null}

      <button
        type="button"
        disabled={mode === 'replace' && !confirmReplace}
        onClick={onApply}
        className="cursor-pointer rounded-md bg-(--btn-active-bg) px-3 py-1.5 text-xs font-medium text-(--btn-active-ink) disabled:cursor-not-allowed disabled:opacity-40"
      >
        {labels.applyImport}
      </button>
    </div>
  );
}
