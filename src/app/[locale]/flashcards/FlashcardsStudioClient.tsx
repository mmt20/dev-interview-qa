'use client';

import { FlashcardDeck, type FlashcardItem, type FlashcardLabels } from '@/features/flashcards';
import {
  ProgressBackupTrigger,
  ProgressBar,
  useProgress,
  type BackupModalLabels,
} from '@/features/progress';
import type { Locale } from '@/config/locales';
import type { LeitnerBox } from '@/types/progress';

interface FlashcardsStudioClientProps {
  cards: FlashcardItem[];
  locale: Locale;
  labels: FlashcardLabels;
  completedLabel: string;
  backupButtonLabel: string;
  backupLabels: BackupModalLabels;
}

export function FlashcardsStudioClient({
  cards,
  locale,
  labels,
  completedLabel,
  backupButtonLabel,
  backupLabels,
}: FlashcardsStudioClientProps) {
  const { learned, leitnerBoxes, recordLeitnerBox } = useProgress();
  const validQuestionIds = cards.map((c) => c.id);

  function handleRateCard(questionId: string, box: LeitnerBox) {
    recordLeitnerBox(questionId, box);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-(--border) bg-(--surface) p-4">
        <div className="min-w-[200px] flex-1">
          <ProgressBar questionIds={validQuestionIds} completedLabel={completedLabel} />
        </div>
        <ProgressBackupTrigger
          buttonLabel={backupButtonLabel}
          validQuestionIds={validQuestionIds}
          labels={backupLabels}
        />
      </div>

      <FlashcardDeck
        cards={cards}
        locale={locale}
        labels={labels}
        learned={learned}
        leitnerBoxes={leitnerBoxes}
        onRateCard={handleRateCard}
      />
    </div>
  );
}
