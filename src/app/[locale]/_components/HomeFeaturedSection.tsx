import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { Badge } from '@/components/ui/badge';
import type { Locale } from '@/config/locales';
import { localizeQuestionItem, type QuestionListItem } from '@/lib/content';
import type { DifficultyLevel } from '@/types/content';

interface HomeFeaturedSectionProps {
  locale: Locale;
  questions: QuestionListItem[];
  labels: {
    title: string;
    subtitle: string;
    diagramBadge: string;
    levels: Record<DifficultyLevel, string>;
  };
}

export function HomeFeaturedSection({ locale, questions, labels }: HomeFeaturedSectionProps) {
  if (questions.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="featured-heading" className="space-y-5">
      <div className="space-y-1">
        <h2 id="featured-heading" className="text-xl font-semibold tracking-tight text-foreground">
          {labels.title}
        </h2>
        <p className="text-sm text-muted-foreground">{labels.subtitle}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {questions.map((q) => {
          const view = localizeQuestionItem(q, locale);
          return (
            <Link
              key={q.id}
              href={view.href}
              className="group flex flex-col justify-between gap-3 rounded-lg border border-border bg-card p-5 transition-colors hover:border-(--border-strong) hover:bg-secondary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[0.65rem] uppercase tracking-[0.04em] text-brand">
                    {q.track} / {q.category}
                  </span>
                  <ArrowUpRight
                    className="size-3.5 text-muted-foreground transition-colors group-hover:text-foreground"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="text-sm font-semibold leading-snug text-foreground group-hover:text-brand">
                  {view.title}
                </h3>
                <p
                  lang={view.contentLocale}
                  dir={view.contentDir}
                  className="line-clamp-2 text-xs text-muted-foreground"
                >
                  {view.summary}
                </p>
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <Badge variant="brand" className="text-[0.62rem]">
                  {labels.diagramBadge}
                </Badge>
                <LevelBadge level={q.level} label={labels.levels[q.level]} />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
