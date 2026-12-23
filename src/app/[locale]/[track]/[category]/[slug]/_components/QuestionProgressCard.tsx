import { ArrowLeft, Layers } from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { BookmarkButton, MarkLearnedButton } from '@/features/progress';

interface QuestionProgressCardProps {
  variant: 'inline' | 'sidebar';
  questionId: string;
  questionIndex: number;
  categoryTotal: number;
  categoryTitle: string;
  categoryHref: string;
  flashcardsHref: string;
  labels: {
    questionLabel: string;
    ofLabel: string;
    backToCategory: string;
    practiceFlashcards: string;
    markLearned: string;
    learned: string;
    saveBookmark: string;
    savedBookmark: string;
  };
}

export function QuestionProgressCard({
  variant,
  questionId,
  questionIndex,
  categoryTotal,
  categoryTitle,
  categoryHref,
  flashcardsHref,
  labels,
}: QuestionProgressCardProps) {
  const buttons = (
    <div className="flex flex-wrap items-center gap-2">
      <MarkLearnedButton
        questionId={questionId}
        markLabel={labels.markLearned}
        learnedLabel={labels.learned}
      />
      <BookmarkButton
        questionId={questionId}
        saveLabel={labels.saveBookmark}
        savedLabel={labels.savedBookmark}
      />
    </div>
  );

  if (variant === 'inline') {
    return (
      <section
        aria-label={categoryTitle}
        className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 sm:p-5 xl:hidden"
      >
        <div className="flex flex-wrap items-center gap-3">
          {categoryTotal > 0 ? (
            <span className="font-mono text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {labels.questionLabel} {questionIndex} {labels.ofLabel} {categoryTotal}
            </span>
          ) : null}
          {buttons}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={categoryHref} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            <ArrowLeft className="size-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
            <span>
              {labels.backToCategory} {categoryTitle}
            </span>
          </Link>
          <Link href={flashcardsHref} className={buttonVariants({ variant: 'pill', size: 'sm' })}>
            <Layers className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{labels.practiceFlashcards}</span>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="shrink-0 space-y-3 rounded-xl border border-border bg-card p-4">
      {categoryTotal > 0 ? (
        <p className="font-mono text-[0.7rem] uppercase tracking-wider text-muted-foreground">
          {labels.questionLabel} {questionIndex} {labels.ofLabel} {categoryTotal}
        </p>
      ) : null}
      {buttons}
      <div className="space-y-1.5 border-t border-border pt-3 text-xs">
        <Link
          href={categoryHref}
          className="flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
          <span className="truncate">
            {labels.backToCategory} {categoryTitle}
          </span>
        </Link>
        <Link
          href={flashcardsHref}
          className="flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          <Layers className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{labels.practiceFlashcards}</span>
        </Link>
      </div>
    </div>
  );
}
