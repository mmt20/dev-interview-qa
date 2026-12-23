import { ArrowRight, Layers } from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Locale } from '@/config/locales';
import { ProgressBackupTrigger, ProgressBar, type BackupModalLabels } from '@/features/progress';

interface HomeHeroSectionProps {
  locale: Locale;
  totalQuestions: number;
  totalDiagrams: number;
  allQuestionIds: string[];
  labels: {
    eyebrow: string;
    title: string;
    subtitle: string;
    startStudying: string;
    flashcards: string;
    statsQuestions: string;
    statsDiagrams: string;
    statsBilingual: string;
    completed: string;
    localProgressHint: string;
    backupButton: string;
  };
  backupLabels: BackupModalLabels;
}

export function HomeHeroSection({
  locale,
  totalQuestions,
  totalDiagrams,
  allQuestionIds,
  labels,
  backupLabels,
}: HomeHeroSectionProps) {
  return (
    <section className="grid gap-8 border-b border-border pb-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end">
      <div className="space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
          <span>{labels.eyebrow}</span>
        </div>

        <h1 className="max-w-3xl text-4xl leading-[1.06] font-semibold tracking-tighter text-foreground sm:text-5xl">
          {labels.title}
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          {labels.subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href={`/${locale}/frontend`}
            className={buttonVariants({ variant: 'pill', size: 'lg' })}
          >
            <span>{labels.startStudying}</span>
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
          <Link
            href={`/${locale}/flashcards`}
            className={buttonVariants({ variant: 'outline', size: 'lg' })}
          >
            <Layers className="size-4" aria-hidden="true" />
            <span>{labels.flashcards}</span>
          </Link>
        </div>
      </div>

      <Card className="gap-0 overflow-hidden p-0">
        <div className="grid grid-cols-3 gap-px border-b border-border bg-border font-mono">
          <div className="bg-card px-4 py-3.5">
            <p className="text-xl font-semibold text-foreground">{totalQuestions}</p>
            <p className="text-[0.65rem] uppercase text-muted-foreground">
              {labels.statsQuestions}
            </p>
          </div>
          <div className="bg-card px-4 py-3.5">
            <p className="text-xl font-semibold text-foreground">{totalDiagrams}</p>
            <p className="text-[0.65rem] uppercase text-muted-foreground">{labels.statsDiagrams}</p>
          </div>
          <div className="bg-card px-4 py-3.5">
            <p className="text-xl font-semibold text-brand">2</p>
            <p className="text-[0.65rem] uppercase text-muted-foreground">
              {labels.statsBilingual}
            </p>
          </div>
        </div>

        <div className="p-5">
          <ProgressBar questionIds={allQuestionIds} completedLabel={labels.completed} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-secondary/40 px-5 py-3">
          <span className="text-[0.7rem] text-muted-foreground">{labels.localProgressHint}</span>
          <ProgressBackupTrigger
            buttonLabel={labels.backupButton}
            validQuestionIds={allQuestionIds}
            labels={backupLabels}
          />
        </div>
      </Card>
    </section>
  );
}
