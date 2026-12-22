'use client';

import { useState, type ComponentType } from 'react';
import type { BackupModalLabels } from './BackupModal';

interface ProgressBackupTriggerProps {
  buttonLabel: string;
  validQuestionIds: string[];
  labels: BackupModalLabels;
}

type ModalComponent = ComponentType<{
  title: string;
  validQuestionIds: string[];
  labels: BackupModalLabels;
  onClose: () => void;
}>;

export function ProgressBackupTrigger({
  buttonLabel,
  validQuestionIds,
  labels,
}: ProgressBackupTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [ModalComp, setModalComp] = useState<ModalComponent | null>(null);

  async function handleOpen() {
    if (!ModalComp) {
      const mod = await import('./BackupModal');
      setModalComp(() => mod.default);
    }
    setIsOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="cursor-pointer rounded-md border border-(--border-strong) bg-transparent px-3 py-1.5 text-xs font-medium text-(--ink) transition-colors hover:bg-(--surface-hover)"
      >
        {buttonLabel}
      </button>
      {isOpen && ModalComp ? (
        <ModalComp
          title={buttonLabel}
          validQuestionIds={validQuestionIds}
          labels={labels}
          onClose={() => setIsOpen(false)}
        />
      ) : null}
    </>
  );
}
