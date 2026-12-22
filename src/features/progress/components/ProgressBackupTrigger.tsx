'use client';

import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
      <Button variant="outline" size="default" onClick={() => void open()}>
        <Download className="size-3.5" aria-hidden="true" />
        <span>{buttonLabel}</span>
      </Button>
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
