'use client';

import { useLazyComponent } from '@/lib/utils/use-lazy-component';
import type { BackupModalLabels } from './BackupModal';

interface ProgressBackupTriggerProps {
  buttonLabel: string;
  validQuestionIds: string[];
  labels: BackupModalLabels;
}

const loadBackupModal = () => import('./BackupModal');

export function ProgressBackupTrigger({
  buttonLabel,
  validQuestionIds,
  labels,
}: ProgressBackupTriggerProps) {
  const { Component: ModalComp, isOpen, open, close } = useLazyComponent(loadBackupModal);

  return (
    <>
      <button
        type="button"
        onClick={() => void open()}
        className="cursor-pointer rounded-md border border-(--border-strong) bg-transparent px-3 py-1.5 text-xs font-medium text-(--ink) transition-colors hover:bg-(--surface-hover)"
      >
        {buttonLabel}
      </button>
      {isOpen && ModalComp ? (
        <ModalComp
          title={buttonLabel}
          validQuestionIds={validQuestionIds}
          labels={labels}
          onClose={close}
        />
      ) : null}
    </>
  );
}
