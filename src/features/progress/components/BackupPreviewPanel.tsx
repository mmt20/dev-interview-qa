'use client';

import { Button } from '@/components/ui/button';
import type { ImportMode, ImportPreview } from '@/types/progress';

export interface BackupPreviewLabels {
  previewTitle: string;
  validIdsLabel: string;
  newlyLearnedLabel: string;
  newlyBookmarkedLabel?: string;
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
    <div className="space-y-3 rounded-md border border-border bg-background p-4 text-xs">
      <p className="font-semibold text-foreground">{labels.previewTitle}</p>
      <dl className="grid grid-cols-2 gap-2 text-muted-foreground">
        <div>
          <dt>{labels.validIdsLabel}</dt>
          <dd className="font-mono text-foreground">{preview.validCount}</dd>
        </div>
        <div>
          <dt>{labels.newlyLearnedLabel}</dt>
          <dd className="font-mono text-foreground">{preview.newlyLearnedCount}</dd>
        </div>
        {labels.newlyBookmarkedLabel ? (
          <div>
            <dt>{labels.newlyBookmarkedLabel}</dt>
            <dd className="font-mono text-foreground">{preview.newlyBookmarkedCount}</dd>
          </div>
        ) : null}
        <div>
          <dt>{labels.boxUpgradesLabel}</dt>
          <dd className="font-mono text-foreground">{preview.boxUpgradeCount}</dd>
        </div>
        <div>
          <dt>{labels.normalizedLabel}</dt>
          <dd className="font-mono text-foreground">{preview.normalizedCount}</dd>
        </div>
        <div>
          <dt>{labels.archivedLabel}</dt>
          <dd className="font-mono text-foreground">{preview.archivedIds.length}</dd>
        </div>
      </dl>

      <fieldset className="space-y-2 border-t border-border pt-3">
        <label className="flex cursor-pointer items-center gap-2 text-foreground">
          <input
            type="radio"
            name="import-mode"
            checked={mode === 'merge'}
            onChange={() => onModeChange('merge')}
          />
          <span>{labels.mergeMode}</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-foreground">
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

      <Button
        variant="default"
        size="sm"
        disabled={mode === 'replace' && !confirmReplace}
        onClick={onApply}
      >
        {labels.applyImport}
      </Button>
    </div>
  );
}
