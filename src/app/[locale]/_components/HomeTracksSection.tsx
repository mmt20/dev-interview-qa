import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { TrackIcon } from '@/components/shared/TrackIcon';
import { Badge } from '@/components/ui/badge';
import type { Locale } from '@/config/locales';
import { ProgressBar } from '@/features/progress';
import type { TrackSummary } from '@/lib/content';
import { pickLocalized } from '@/lib/i18n';

interface HomeTracksSectionProps {
  locale: Locale;
  trackSummaries: TrackSummary[];
  trackQuestionIds: Map<string, string[]>;
  totalQuestions: number;
  labels: {
    heading: string;
    questionsLabel: string;
    categoriesLabel: string;
    comingSoon: string;
    completed: string;
  };
}

export function HomeTracksSection({
  locale,
  trackSummaries,
  trackQuestionIds,
  totalQuestions,
  labels,
}: HomeTracksSectionProps) {
  return (
    <section aria-labelledby="tracks-heading" className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <h2 id="tracks-heading" className="text-xl font-semibold tracking-tight text-foreground">
          {labels.heading}
        </h2>
        <span className="font-mono text-[0.7rem] text-muted-foreground">
          {totalQuestions} {labels.questionsLabel}
        </span>
      </div>

      <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
        {trackSummaries.map((track) => {
          const title = pickLocalized(track.config.title, locale);
          const description = pickLocalized(track.config.description, locale);
          const qIds = trackQuestionIds.get(track.config.slug) ?? [];
          const previewCategories = track.categories.slice(0, 3);
          const remainingCount = Math.max(0, track.categories.length - previewCategories.length);

          return (
            <Link
              key={track.config.slug}
              href={`/${locale}/${track.config.slug}`}
              className="group flex flex-col justify-between gap-5 bg-card p-6 transition-colors hover:bg-secondary/60"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground">
                    <TrackIcon track={track.config.slug} className="size-4" />
                  </span>
                  <ArrowRight
                    className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h3 className="text-base font-semibold tracking-[-0.02em] text-foreground">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
                </div>
                {previewCategories.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {previewCategories.map((cat) => (
                      <Badge key={cat.config.slug} variant="secondary" className="text-[0.62rem]">
                        {pickLocalized(cat.config.title, locale)}
                      </Badge>
                    ))}
                    {remainingCount > 0 ? (
                      <span className="font-mono text-[0.65rem] text-muted-foreground">
                        +{remainingCount}
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="space-y-3 border-t border-border pt-4">
                {qIds.length > 0 ? (
                  <ProgressBar questionIds={qIds} completedLabel={labels.completed} />
                ) : null}
                <p className="font-mono text-[0.7rem] text-muted-foreground">
                  {track.questionCount > 0
                    ? `${track.questionCount} ${labels.questionsLabel} · ${track.categoryCount} ${labels.categoriesLabel}`
                    : labels.comingSoon}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
