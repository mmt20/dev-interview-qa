import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProgressBackupTrigger, ProgressBar } from '@/features/progress';
import { getBuildInfo } from '@/lib/build-info';
import { getAllQuestions, getTrackSummaries } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildHomeMetadata } from '@/lib/seo';

interface HomePageProps {
  params: Promise<{ locale: string }>;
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
  const buildInfo = getBuildInfo();
  const trackSummaries = getTrackSummaries();
  const allQuestionIds = getAllQuestions().map((q) => q.id);

  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <p className="inline-block rounded-full border border-(--border) px-2.5 py-0.5 font-mono text-[0.7rem] font-medium uppercase tracking-[0.04em] text-(--muted)">
          {dict.hero.eyebrow}
        </p>
        <h1 className="max-w-3xl text-4xl leading-[1.1] font-semibold tracking-tighter text-(--ink) sm:text-[2.75rem]">
          {dict.hero.title}
        </h1>
        <p className="max-w-2xl text-(--ink-secondary)">{dict.hero.subtitle}</p>
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <div className="min-w-[220px] max-w-sm flex-1">
            <ProgressBar questionIds={allQuestionIds} completedLabel={dict.progress.completed} />
          </div>
          <Link
            href={`/${locale}/flashcards`}
            className="rounded-md bg-(--btn-active-bg) px-3.5 py-1.5 text-xs font-medium text-(--btn-active-ink) transition-opacity hover:opacity-90"
          >
            {dict.nav.flashcards}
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
      </section>

      <section aria-labelledby="tracks-heading" className="space-y-5">
        <h2 id="tracks-heading" className="text-lg font-semibold tracking-[-0.02em] text-(--ink)">
          {dict.tracks.heading}
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {trackSummaries.map((track) => {
            const title = (locale === 'ar' && track.config.title.ar) || track.config.title.en;
            const description =
              (locale === 'ar' && track.config.description.ar) || track.config.description.en;
            return (
              <Link
                key={track.config.slug}
                href={`/${locale}/${track.config.slug}`}
                className="group flex flex-col justify-between rounded-lg border border-(--border) bg-(--surface) p-5 transition-colors hover:border-(--border-strong)"
              >
                <div>
                  <h3 className="text-base font-semibold tracking-[-0.02em] text-(--ink)">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm text-(--muted)">{description}</p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-(--border) pt-3 font-mono text-[0.7rem] text-(--muted)">
                  <span>
                    {track.questionCount > 0
                      ? `${track.questionCount} ${dict.tracks.questionsLabel} · ${track.categoryCount} ${dict.tracks.categoriesLabel}`
                      : dict.tracks.comingSoon}
                  </span>
                  <span className="text-(--accent) transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="about-heading"
        className="rounded-lg border border-(--border) bg-(--surface) p-5"
      >
        <h2 id="about-heading" className="text-base font-semibold tracking-[-0.02em] text-(--ink)">
          {dict.about.heading}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-(--muted)">{dict.about.description}</p>
        <dl
          className="mt-4 grid gap-3 border-t border-(--border) pt-4 text-xs text-(--muted) sm:grid-cols-3"
          dir="ltr"
        >
          <div>
            <dt className="font-mono text-[0.7rem] uppercase tracking-[0.04em] text-(--muted)">
              Version
            </dt>
            <dd className="mt-0.5 font-mono text-(--ink)">{buildInfo.version}</dd>
          </div>
          <div>
            <dt className="font-mono text-[0.7rem] uppercase tracking-[0.04em] text-(--muted)">
              Build ID
            </dt>
            <dd className="mt-0.5 font-mono text-(--ink)">{buildInfo.buildId}</dd>
          </div>
          <div>
            <dt className="font-mono text-[0.7rem] uppercase tracking-[0.04em] text-(--muted)">
              Branch
            </dt>
            <dd className="mt-0.5 font-mono text-(--ink)">{buildInfo.branch}</dd>
          </div>
        </dl>
        <div className="mt-4">
          <Link href="/api/version" className="text-xs font-medium text-(--accent) hover:underline">
            {dict.about.versionEndpoint} →
          </Link>
        </div>
      </section>
    </div>
  );
}
