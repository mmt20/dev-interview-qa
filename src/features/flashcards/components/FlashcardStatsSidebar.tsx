'use client';

import { ArrowUpRight, Bookmark, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Kbd } from '@/components/ui/kbd';
import type { Locale } from '@/config/locales';
import type { LeitnerBox } from '@/types/progress';
import { LEITNER_MASTERED_BOX, LEITNER_MIN_BOX } from '../engine/leitner';
import type { FlashcardItem, FlashcardLabels } from '../types/flashcards';

interface FlashcardStatsSidebarProps {
  locale: Locale;
  activeDeckCards: FlashcardItem[];
  leitnerBoxes: Record<string, LeitnerBox>;
  knownCount: number;
  learningCount: number;
  pointer: number;
  totalSavedCount: number;
  savedOnlyActive: boolean;
  onToggleSavedOnly: () => void;
  labels: FlashcardLabels;
  onRestart: () => void;
  topSlot?: ReactNode;
}

export function FlashcardStatsSidebar({
  locale,
  activeDeckCards,
  leitnerBoxes,
  knownCount,
  learningCount,
  pointer,
  totalSavedCount,
  savedOnlyActive,
  onToggleSavedOnly,
  labels,
  onRestart,
  topSlot,
}: FlashcardStatsSidebarProps) {
  let newCount = 0;
  let reviewingCount = 0;
  let masteredCount = 0;

  for (const card of activeDeckCards) {
    const box = leitnerBoxes[card.id] ?? LEITNER_MIN_BOX;
    if (box >= LEITNER_MASTERED_BOX) {
      masteredCount += 1;
    } else if (box > LEITNER_MIN_BOX) {
      reviewingCount += 1;
    } else {
      newCount += 1;
    }
  }

  const total = activeDeckCards.length;
  const masteredPct = total > 0 ? Math.round((masteredCount / total) * 100) : 0;
  const reviewingPct = total > 0 ? Math.round((reviewingCount / total) * 100) : 0;
  const hasSessionActivity = knownCount + learningCount > 0 || pointer > 0;

  return (
    <aside className="space-y-4 lg:sticky lg:top-20">
      {topSlot}

      <Card className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
            {labels.deckBreakdown}
          </h2>
          <span className="font-mono text-[0.68rem] text-foreground">{total}</span>
        </div>

        <div
          className="flex h-1.5 w-full overflow-hidden rounded-full bg-border"
          aria-hidden="true"
        >
          {masteredPct > 0 ? (
            <div className="h-full bg-brand" style={{ width: `${masteredPct}%` }} />
          ) : null}
          {reviewingPct > 0 ? (
            <div className="h-full bg-foreground/45" style={{ width: `${reviewingPct}%` }} />
          ) : null}
        </div>

        <dl className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
              <span>{labels.boxMastered}</span>
            </dt>
            <dd className="font-mono font-medium text-foreground">{masteredCount}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <span className="size-2 rounded-full bg-foreground/45" aria-hidden="true" />
              <span>{labels.boxReviewing}</span>
            </dt>
            <dd className="font-mono font-medium text-foreground">{reviewingCount}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <span className="size-2 rounded-full bg-border" aria-hidden="true" />
              <span>{labels.boxNew}</span>
            </dt>
            <dd className="font-mono font-medium text-foreground">{newCount}</dd>
          </div>
        </dl>
      </Card>

      <Card className="space-y-3 p-4">
        <h2 className="font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {labels.sessionStats}
        </h2>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border">
          <div className="bg-background px-3 py-2.5 text-center">
            <p className="font-mono text-xl font-semibold text-brand">{knownCount}</p>
            <p className="text-[0.68rem] text-muted-foreground">{labels.knownCount}</p>
          </div>
          <div className="bg-background px-3 py-2.5 text-center">
            <p className="font-mono text-xl font-semibold text-foreground">{learningCount}</p>
            <p className="text-[0.68rem] text-muted-foreground">{labels.learningCount}</p>
          </div>
        </div>
        {hasSessionActivity ? (
          <Button type="button" variant="outline" size="sm" onClick={onRestart} className="w-full">
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>{labels.restart}</span>
          </Button>
        ) : null}
        <Button
          type="button"
          variant={savedOnlyActive ? 'secondary' : 'outline'}
          size="sm"
          aria-pressed={savedOnlyActive}
          onClick={onToggleSavedOnly}
          className={`w-full justify-between ${
            savedOnlyActive ? 'border border-(--brand)/40 bg-(--brand-soft) text-brand' : ''
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <Bookmark
              className={`size-3.5 ${savedOnlyActive ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{savedOnlyActive ? labels.savedCount : labels.practiceSaved}</span>
          </span>
          <span dir="ltr" className="font-mono text-xs">
            {totalSavedCount}
          </span>
        </Button>
        {labels.viewAllSaved ? (
          <Link
            href={`/${locale}/saved`}
            className="flex items-center justify-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <span>{labels.viewAllSaved}</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </Card>

      <Card className="hidden space-y-2.5 p-4 lg:block">
        <h2 className="font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {labels.shortcutsTitle}
        </h2>
        <dl className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">{labels.shortcutFlip}</dt>
            <dd>
              <Kbd>Space</Kbd>
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">{labels.stillLearning}</dt>
            <dd>
              <Kbd>1</Kbd>
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">{labels.knowIt}</dt>
            <dd>
              <Kbd>2</Kbd>
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">{labels.shortcutNavigate}</dt>
            <dd className="flex items-center gap-1">
              <Kbd>←</Kbd>
              <Kbd>→</Kbd>
            </dd>
          </div>
        </dl>
      </Card>
    </aside>
  );
}
