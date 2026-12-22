import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBuildInfo } from '@/lib/build-info';
import { getDictionary, isLocale } from '@/lib/i18n';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const buildInfo = getBuildInfo();

  const tracks = [
    { key: 'frontend', title: dict.tracks.frontend, description: dict.tracks.frontendDesc },
    { key: 'backend', title: dict.tracks.backend, description: dict.tracks.backendDesc },
    { key: 'devops', title: dict.tracks.devops, description: dict.tracks.devopsDesc },
  ];

  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <p className="inline-block rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
          {dict.hero.eyebrow}
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
          {dict.hero.title}
        </h1>
        <p className="max-w-2xl text-lg text-[var(--muted)]">{dict.hero.subtitle}</p>
      </section>

      <section aria-labelledby="tracks-heading" className="space-y-5">
        <h2 id="tracks-heading" className="text-xl font-semibold text-[var(--ink)]">
          {dict.tracks.heading}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {tracks.map((track) => (
            <article
              key={track.key}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <h3 className="text-lg font-semibold text-[var(--ink)]">{track.title}</h3>
              <p className="mt-2 text-sm text-[var(--muted)]">{track.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="about-heading"
        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <h2 id="about-heading" className="text-lg font-semibold text-[var(--ink)]">
          {dict.about.heading}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">{dict.about.description}</p>
        <dl className="mt-4 grid gap-3 text-xs text-[var(--muted)] sm:grid-cols-3" dir="ltr">
          <div>
            <dt className="font-semibold text-[var(--ink)]">Version</dt>
            <dd className="font-mono">{buildInfo.version}</dd>
          </div>
          <div>
            <dt className="font-semibold text-[var(--ink)]">Build ID</dt>
            <dd className="font-mono">{buildInfo.buildId}</dd>
          </div>
          <div>
            <dt className="font-semibold text-[var(--ink)]">Branch</dt>
            <dd className="font-mono">{buildInfo.branch}</dd>
          </div>
        </dl>
        <div className="mt-4">
          <Link
            href="/api/version"
            className="text-sm font-medium text-[var(--accent)] hover:underline"
          >
            {dict.about.versionEndpoint} →
          </Link>
        </div>
      </section>
    </div>
  );
}
