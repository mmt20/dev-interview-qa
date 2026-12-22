'use client';

import { Card } from '@/components/ui/card';
import type { Locale } from '@/config/locales';
import { FlashcardDeck, type FlashcardItem, type FlashcardLabels } from '@/features/flashcards';
import {
  ProgressBackupTrigger,
  ProgressBar,
  useProgress,
  type BackupModalLabels,
} from '@/features/progress';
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
  const { learned, leitnerBoxes, bookmarks, recordLeitnerBox, toggleBookmark } = useProgress();
  const validQuestionIds = cards.map((c) => c.id);

  function handleRateCard(questionId: string, box: LeitnerBox) {
    recordLeitnerBox(questionId, box);
  }

  return (
    <FlashcardDeck
      cards={cards}
      locale={locale}
      labels={labels}
      learned={learned}
      leitnerBoxes={leitnerBoxes}
      bookmarks={bookmarks}
      onRateCard={handleRateCard}
      onToggleBookmark={toggleBookmark}
      sidebarTopSlot={
        <Card className="space-y-4 p-4">
          <ProgressBar questionIds={validQuestionIds} completedLabel={completedLabel} />
          <div className="flex justify-start">
            <ProgressBackupTrigger
              buttonLabel={backupButtonLabel}
              validQuestionIds={validQuestionIds}
              labels={backupLabels}
            />
          </div>
        </Card>
      }
    />
  );
}
