import { Layers } from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Locale } from '@/config/locales';
import { ProgressBar } from '@/features/progress';
import type { TrackQuestionTarget } from '@/features/study';
import type { DifficultyLevel } from '@/types/content';
import { StudyContinueCtaClient } from '../../../_components/StudyContinueCtaClient';

interface CategoryHeroSectionProps {
  locale: Locale;
  trackSlug: string;
  trackTitle: string;
  categorySlug: string;
  catTitle: string;
  catIndex: number;
  totalCategories: number;
  questionCount: number;
  diagramCount: number;
  totalReadMinutes: number;
  levels: Record<DifficultyLevel, number>;
  questionIds: string[];
  questionTargets: TrackQuestionTarget[];
  labels: {
    startStudying: string;
    continueStudying: string;
    reviewCategory: string;
    practiceFlashcards: string;
    statsQuestionsHeading: string;
    statsDiagramsHeading: string;
    estReadLabel: string;
    minShort: string;
    statsLevelsHeading: string;
    completed: string;
    levels: Record<DifficultyLevel, string>;
  };
}

export function CategoryHeroSection({
  locale,
  trackSlug,
  trackTitle,
  categorySlug,
  catTitle,
  catIndex,
  totalCategories,
  questionCount,
  diagramCount,
  totalReadMinutes,
  levels,
  questionIds,
  questionTargets,
  labels,
}: CategoryHeroSectionProps) {
  return (
    <section className="grid gap-6 border-b border-border pb-8 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-end">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
          <span>{trackTitle}</span>
          {totalCategories > 0 && catIndex > 0 ? (
            <>
              <span aria-hidden="true">·</span>
              <span dir="ltr">
                {String(catIndex).padStart(2, '0')}/{String(totalCategories).padStart(2, '0')}
              </span>
            </>
          ) : null}
        </div>

        <h1 className="text-3xl leading-[1.08] font-semibold tracking-tighter text-foreground sm:text-4xl">
          {catTitle}
        </h1>

        {questionIds.length > 0 ? (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <StudyContinueCtaClient
              questions={questionTargets}
              startLabel={labels.startStudying}
              continueLabel={labels.continueStudying}
              reviewLabel={labels.reviewCategory}
            />
            <Link
              href={`/${locale}/flashcards?track=${trackSlug}&category=${categorySlug}`}
              className={buttonVariants({ variant: 'outline', size: 'lg' })}
            >
              <Layers className="size-4" aria-hidden="true" />
              <span>{labels.practiceFlashcards}</span>
            </Link>
          </div>
        ) : null}
      </div>

      <Card className="gap-0 overflow-hidden p-0">
        <dl className="grid grid-cols-3 gap-px border-b border-border bg-border font-mono">
          <div className="bg-card px-4 py-3.5">
            <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
              {labels.statsQuestionsHeading}
            </dt>
            <dd className="mt-1 text-xl font-semibold text-foreground">{questionCount}</dd>
          </div>
          {diagramCount > 0 ? (
            <div className="bg-card px-4 py-3.5">
              <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                {labels.statsDiagramsHeading}
              </dt>
              <dd className="mt-1 text-xl font-semibold text-brand">{diagramCount}</dd>
            </div>
          ) : (
            <div className="bg-card px-4 py-3.5">
              <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                {labels.estReadLabel}
              </dt>
              <dd className="mt-1 text-base font-semibold text-foreground sm:text-lg">
                ~{totalReadMinutes} {labels.minShort}
              </dd>
            </div>
          )}
          <div className="bg-card px-4 py-3.5">
            <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
              {labels.statsLevelsHeading}
            </dt>
            <dd
              dir="ltr"
              title={`${labels.levels.junior}: ${levels.junior} · ${labels.levels.mid}: ${levels.mid} · ${labels.levels.senior}: ${levels.senior}`}
              className="mt-1 text-sm font-semibold text-foreground sm:text-base"
            >
              {levels.junior} · {levels.mid} · {levels.senior}
            </dd>
          </div>
        </dl>

        {questionIds.length > 0 ? (
          <div className="p-5">
            <ProgressBar questionIds={questionIds} completedLabel={labels.completed} />
          </div>
        ) : null}
      </Card>
    </section>
  );
}
