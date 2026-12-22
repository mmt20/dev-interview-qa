import { ArrowRight, ArrowUpRight, Database, Layers, Layout, Terminal } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ProgressBackupTrigger, ProgressBar } from '@/features/progress';
import { getBuildInfo } from '@/lib/build-info';
import { getAllQuestions, getTrackSummaries } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildHomeMetadata } from '@/lib/seo';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

const TRACK_ICONS = {
  frontend: Layout,
  backend: Database,
  devops: Terminal,
};

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildHomeMetadata(locale);
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const buildInfo = getBuildInfo();
  const trackSummaries = getTrackSummaries();
  const allQuestions = getAllQuestions();
  const allQuestionIds = allQuestions.map((q) => q.id);

  const trackQuestionIds = new Map<string, string[]>();
  for (const q of allQuestions) {
    const existing = trackQuestionIds.get(q.track) ?? [];
    existing.push(q.id);
    trackQuestionIds.set(q.track, existing);
  }

  const featuredQuestions = allQuestions.filter((q) => q.hasDiagram).slice(0, 6);

  return (
    <div className="space-y-16">
      <section className="grid gap-8 border-b border-border pb-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.04em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
            <span>{dict.hero.eyebrow}</span>
          </div>

          <h1 className="max-w-3xl text-4xl leading-[1.06] font-semibold tracking-tighter text-foreground sm:text-5xl">
            {dict.hero.title}
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
            {dict.hero.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={`/${locale}/frontend`}
              className={buttonVariants({ variant: 'pill', size: 'lg' })}
            >
              <span>{dict.hero.startStudying}</span>
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
            <Link
              href={`/${locale}/flashcards`}
              className={buttonVariants({ variant: 'outline', size: 'lg' })}
            >
              <Layers className="size-4" aria-hidden="true" />
              <span>{dict.nav.flashcards}</span>
            </Link>
            <ProgressBackupTrigger
              buttonLabel={dict.progress.backupButton}
              validQuestionIds={allQuestionIds}
              labels={{
                exportJson: dict.progress.exportJson,
                importJson: dict.progress.importJson,
                mergeMode: dict.progress.mergeMode,
                replaceMode: dict.progress.replaceMode,
                replaceConfirm: dict.progress.replaceConfirm,
                applyImport: dict.progress.applyImport,
                pruneArchived: dict.progress.pruneArchived,
                previewTitle: dict.progress.previewTitle,
                validIdsLabel: dict.progress.validIdsLabel,
                newlyLearnedLabel: dict.progress.newlyLearnedLabel,
                boxUpgradesLabel: dict.progress.boxUpgradesLabel,
                normalizedLabel: dict.progress.normalizedLabel,
                archivedLabel: dict.progress.archivedLabel,
                invalidFile: dict.progress.invalidFile,
                futureVersionError: dict.progress.futureVersionError,
                close: dict.progress.close,
                importSuccess: dict.progress.importSuccess,
              }}
            />
          </div>
        </div>

        <Card className="space-y-4 p-5">
          <div className="grid grid-cols-3 gap-2 border-b border-border pb-4 font-mono">
            <div>
              <p className="text-xl font-semibold text-foreground">{allQuestions.length}</p>
              <p className="text-[0.65rem] uppercase text-muted-foreground">
                {dict.hero.statsQuestions}
              </p>
            </div>
            <div>
              <p className="text-xl font-semibold text-foreground">{trackSummaries.length}</p>
              <p className="text-[0.65rem] uppercase text-muted-foreground">
                {dict.hero.statsTracks}
              </p>
            </div>
            <div>
              <p className="text-xl font-semibold text-brand">2</p>
              <p className="text-[0.65rem] uppercase text-muted-foreground">
                {dict.hero.statsBilingual}
              </p>
            </div>
          </div>
          <ProgressBar questionIds={allQuestionIds} completedLabel={dict.progress.completed} />
        </Card>
      </section>

      <section aria-labelledby="tracks-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <h2
            id="tracks-heading"
            className="text-xl font-semibold tracking-[-0.025em] text-foreground"
          >
            {dict.tracks.heading}
          </h2>
          <span className="font-mono text-[0.7rem] text-muted-foreground">
            {allQuestions.length} {dict.tracks.questionsLabel}
          </span>
        </div>

        <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
          {trackSummaries.map((track) => {
            const title = (locale === 'ar' && track.config.title.ar) || track.config.title.en;
            const description =
              (locale === 'ar' && track.config.description.ar) || track.config.description.en;
            const Icon = TRACK_ICONS[track.config.slug as keyof typeof TRACK_ICONS] ?? Layout;
            const qIds = trackQuestionIds.get(track.config.slug) ?? [];

            return (
              <Link
                key={track.config.slug}
                href={`/${locale}/${track.config.slug}`}
                className="group flex flex-col justify-between gap-5 bg-card p-6 transition-colors hover:bg-secondary/60"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground">
                      <Icon className="size-4" aria-hidden="true" />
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
                </div>

                <div className="space-y-3 border-t border-border pt-4">
                  {qIds.length > 0 ? (
                    <ProgressBar questionIds={qIds} completedLabel={dict.progress.completed} />
                  ) : null}
                  <p className="font-mono text-[0.7rem] text-muted-foreground">
                    {track.questionCount > 0
                      ? `${track.questionCount} ${dict.tracks.questionsLabel} · ${track.categoryCount} ${dict.tracks.categoriesLabel}`
                      : dict.tracks.comingSoon}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {featuredQuestions.length > 0 ? (
        <section aria-labelledby="featured-heading" className="space-y-5">
          <div className="space-y-1">
            <h2
              id="featured-heading"
              className="text-xl font-semibold tracking-[-0.025em] text-foreground"
            >
              {dict.hero.featuredTitle}
            </h2>
            <p className="text-sm text-muted-foreground">{dict.hero.featuredSubtitle}</p>
          </div>

          <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {featuredQuestions.map((q) => {
              const useAr = locale === 'ar' && q.arFrontmatter !== null;
              const fm = useAr && q.arFrontmatter ? q.arFrontmatter : q.enFrontmatter;
              return (
                <Link
                  key={q.id}
                  href={`/${locale}/${q.track}/${q.category}/${q.slug}`}
                  className="group flex flex-col justify-between gap-3 bg-card p-5 transition-colors hover:bg-secondary/60"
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
                      {fm.title}
                    </h3>
                    <p
                      lang={useAr ? 'ar' : 'en'}
                      dir={useAr ? 'rtl' : 'ltr'}
                      className="line-clamp-2 text-xs text-muted-foreground"
                    >
                      {fm.summary}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 pt-1">
                    <Badge variant="brand" className="text-[0.62rem]">
                      {dict.study.diagramBadge}
                    </Badge>
                    <LevelBadge level={q.level} label={dict.levels[q.level]} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="about-heading">
        <Card className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <h2
                id="about-heading"
                className="text-base font-semibold tracking-[-0.02em] text-foreground"
              >
                {dict.about.heading}
              </h2>
              <p className="max-w-2xl text-sm text-muted-foreground">{dict.about.description}</p>
            </div>
            <Link href="/api/version" className={buttonVariants({ variant: 'link', size: 'sm' })}>
              <span>{dict.about.versionEndpoint}</span>
              <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
          <dl
            className="mt-5 grid gap-4 border-t border-border pt-4 text-xs text-muted-foreground sm:grid-cols-3"
            dir="ltr"
          >
            <div>
              <dt className="font-mono text-[0.68rem] uppercase tracking-[0.04em]">Version</dt>
              <dd className="mt-0.5 font-mono text-foreground">{buildInfo.version}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.68rem] uppercase tracking-[0.04em]">Build ID</dt>
              <dd className="mt-0.5 font-mono text-foreground">{buildInfo.buildId}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.68rem] uppercase tracking-[0.04em]">Branch</dt>
              <dd className="mt-0.5 font-mono text-foreground">{buildInfo.branch}</dd>
            </div>
          </dl>
        </Card>
      </section>
    </div>
  );
}
