import {
  ArrowRight,
  ArrowUpRight,
  Database,
  Languages,
  Layers,
  Layout,
  Terminal,
  Workflow,
  Zap,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GitHubIcon } from '@/components/shared/GitHubIcon';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { GITHUB_CONFIG } from '@/config/github';
import { ProgressBackupTrigger, ProgressBar } from '@/features/progress';
import { getAllQuestions, getTrackSummaries, type QuestionListItem } from '@/lib/content';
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

function selectBalancedFeatured(questions: QuestionListItem[], limit = 6): QuestionListItem[] {
  const byTrack = new Map<string, QuestionListItem[]>();
  for (const q of questions) {
    if (!q.hasDiagram) continue;
    const list = byTrack.get(q.track) ?? [];
    list.push(q);
    byTrack.set(q.track, list);
  }

  const orderedTracks = ['frontend', 'backend', 'devops', ...byTrack.keys()];
  const uniqueTracks = [...new Set(orderedTracks)].filter((t) => (byTrack.get(t)?.length ?? 0) > 0);
  const selected: QuestionListItem[] = [];
  let round = 0;

  while (selected.length < limit) {
    let addedInRound = false;
    for (const track of uniqueTracks) {
      const candidate = byTrack.get(track)?.[round];
      if (candidate && selected.length < limit) {
        selected.push(candidate);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    round += 1;
  }

  return selected;
}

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
  const trackSummaries = getTrackSummaries();
  const allQuestions = getAllQuestions();
  const allQuestionIds = allQuestions.map((q) => q.id);
  const totalDiagramCount = allQuestions.filter((q) => q.hasDiagram).length;

  const trackQuestionIds = new Map<string, string[]>();
  for (const q of allQuestions) {
    const existing = trackQuestionIds.get(q.track) ?? [];
    existing.push(q.id);
    trackQuestionIds.set(q.track, existing);
  }

  const featuredQuestions = selectBalancedFeatured(allQuestions, 6);

  const pillars = [
    { key: 'diagrams', Icon: Workflow, ...dict.hero.pillars.diagrams },
    { key: 'flashcards', Icon: Layers, ...dict.hero.pillars.flashcards },
    { key: 'localFirst', Icon: Zap, ...dict.hero.pillars.localFirst },
    { key: 'bilingual', Icon: Languages, ...dict.hero.pillars.bilingual },
  ];

  return (
    <div className="space-y-16">
      <section className="grid gap-8 border-b border-border pb-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end">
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
          </div>
        </div>

        <Card className="gap-0 overflow-hidden p-0">
          <div className="grid grid-cols-3 gap-px border-b border-border bg-border font-mono">
            <div className="bg-card px-4 py-3.5">
              <p className="text-xl font-semibold text-foreground">{allQuestions.length}</p>
              <p className="text-[0.65rem] uppercase text-muted-foreground">
                {dict.hero.statsQuestions}
              </p>
            </div>
            <div className="bg-card px-4 py-3.5">
              <p className="text-xl font-semibold text-foreground">{totalDiagramCount}</p>
              <p className="text-[0.65rem] uppercase text-muted-foreground">
                {dict.hero.statsDiagrams}
              </p>
            </div>
            <div className="bg-card px-4 py-3.5">
              <p className="text-xl font-semibold text-brand">2</p>
              <p className="text-[0.65rem] uppercase text-muted-foreground">
                {dict.hero.statsBilingual}
              </p>
            </div>
          </div>

          <div className="p-5">
            <ProgressBar questionIds={allQuestionIds} completedLabel={dict.progress.completed} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-secondary/40 px-5 py-3">
            <span className="text-[0.7rem] text-muted-foreground">
              {dict.hero.localProgressHint}
            </span>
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
        </Card>
      </section>

      <section aria-labelledby="pillars-heading" className="space-y-5">
        <h2
          id="pillars-heading"
          className="text-xl font-semibold tracking-[-0.025em] text-foreground"
        >
          {dict.hero.pillarsHeading}
        </h2>

        <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map(({ key, Icon, title, description }) => (
            <div key={key} className="space-y-3 bg-card p-5">
              <span className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-foreground">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold tracking-[-0.015em] text-foreground">
                  {title}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
              </div>
            </div>
          ))}
        </div>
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
                  {previewCategories.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {previewCategories.map((cat) => {
                        const catTitle =
                          (locale === 'ar' && cat.config.title.ar) || cat.config.title.en;
                        return (
                          <Badge
                            key={cat.config.slug}
                            variant="secondary"
                            className="text-[0.62rem]"
                          >
                            {catTitle}
                          </Badge>
                        );
                      })}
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

      <section aria-labelledby="contribute-heading">
        <Card className="p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <p className="inline-flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.05em] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
                <span>{dict.contribute.eyebrow}</span>
              </p>
              <h2
                id="contribute-heading"
                className="text-xl font-semibold tracking-[-0.025em] text-foreground"
              >
                {dict.contribute.heading}
              </h2>
              <p className="max-w-2xl text-sm text-muted-foreground">
                {dict.contribute.description}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <a
                href={GITHUB_CONFIG.repoUrl}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: 'pill', size: 'default' })}
              >
                <GitHubIcon className="size-4" />
                <span>{dict.contribute.ctaGitHub}</span>
              </a>
              <Link
                href={`/${locale}/flashcards`}
                className={buttonVariants({ variant: 'outline', size: 'default' })}
              >
                <Layers className="size-4" aria-hidden="true" />
                <span>{dict.contribute.ctaFlashcards}</span>
              </Link>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
