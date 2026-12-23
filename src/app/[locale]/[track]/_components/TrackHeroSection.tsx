import { Layers } from 'lucide-react';
import Link from 'next/link';
import { TrackIcon } from '@/components/shared/TrackIcon';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Locale } from '@/config/locales';
import { ProgressBar } from '@/features/progress';
import type { TrackQuestionTarget } from '@/features/study';
import type { DifficultyLevel } from '@/types/content';
import { StudyContinueCtaClient } from '../../_components/StudyContinueCtaClient';

interface TrackHeroSectionProps {
  locale: Locale;
  trackSlug: string;
  trackTitle: string;
  trackDesc: string;
  questionCount: number;
  categoryCount: number;
  diagramCount: number;
  levelCounts: Record<DifficultyLevel, number>;
  questionIds: string[];
  questionTargets: TrackQuestionTarget[];
  labels: {
    eyebrow: string;
    startStudying: string;
    continueStudying: string;
    reviewTrack: string;
    practiceFlashcards: string;
    statsQuestionsHeading: string;
    statsCategoriesHeading: string;
    statsDiagramsHeading: string;
    statsLevelsHeading: string;
    completed: string;
    levels: Record<DifficultyLevel, string>;
  };
}

export function TrackHeroSection({
  locale,
  trackSlug,
  trackTitle,
  trackDesc,
  questionCount,
  categoryCount,
  diagramCount,
  levelCounts,
  questionIds,
  questionTargets,
  labels,
}: TrackHeroSectionProps) {
  return (
    <section className="grid gap-8 border-b border-border pb-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
      <div className="space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
          <TrackIcon track={trackSlug} className="size-3.5 text-brand" />
          <span>{labels.eyebrow}</span>
        </div>

        <div className="space-y-3">
          <h1 className="text-4xl leading-[1.06] font-semibold tracking-tighter text-foreground sm:text-5xl">
            {trackTitle}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">{trackDesc}</p>
        </div>

        {questionIds.length > 0 ? (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <StudyContinueCtaClient
              questions={questionTargets}
              startLabel={labels.startStudying}
              continueLabel={labels.continueStudying}
              reviewLabel={labels.reviewTrack}
            />
            <Link
              href={`/${locale}/flashcards?track=${trackSlug}`}
              className={buttonVariants({ variant: 'outline', size: 'lg' })}
            >
              <Layers className="size-4" aria-hidden="true" />
              <span>{labels.practiceFlashcards}</span>
            </Link>
          </div>
        ) : null}
      </div>

      <Card className="gap-0 overflow-hidden p-0">
        <dl className="grid grid-cols-2 gap-px border-b border-border bg-border font-mono">
          <div className="bg-card px-4 py-3.5">
            <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
              {labels.statsQuestionsHeading}
            </dt>
            <dd className="mt-1 text-xl font-semibold text-foreground">{questionCount}</dd>
          </div>
          <div className="bg-card px-4 py-3.5">
            <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
              {labels.statsCategoriesHeading}
            </dt>
            <dd className="mt-1 text-xl font-semibold text-foreground">{categoryCount}</dd>
          </div>
          <div className="bg-card px-4 py-3.5">
            <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
              {labels.statsDiagramsHeading}
            </dt>
            <dd className="mt-1 text-xl font-semibold text-brand">{diagramCount}</dd>
          </div>
          <div className="bg-card px-4 py-3.5">
            <dt className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
              {labels.statsLevelsHeading}
            </dt>
            <dd
              dir="ltr"
              title={`${labels.levels.junior}: ${levelCounts.junior} · ${labels.levels.mid}: ${levelCounts.mid} · ${labels.levels.senior}: ${levelCounts.senior}`}
              className="mt-1 text-sm font-semibold text-foreground sm:text-base"
            >
              {levelCounts.junior} · {levelCounts.mid} · {levelCounts.senior}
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
