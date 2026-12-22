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
        <p className="inline-block rounded-full border border-(--border) px-2.5 py-0.5 font-mono text-[0.7rem] font-medium uppercase tracking-[0.04em] text-(--muted)">
          {dict.hero.eyebrow}
        </p>
        <h1 className="max-w-3xl text-4xl leading-[1.1] font-semibold tracking-tighter text-(--ink) sm:text-[2.75rem]">
          {dict.hero.title}
        </h1>
        <p className="max-w-2xl text-(--ink-secondary)">{dict.hero.subtitle}</p>
      </section>

      <section aria-labelledby="tracks-heading" className="space-y-5">
        <h2 id="tracks-heading" className="text-lg font-semibold tracking-[-0.02em] text-(--ink)">
          {dict.tracks.heading}
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {tracks.map((track) => (
            <article
              key={track.key}
              className="rounded-lg border border-(--border) bg-(--surface) p-5 transition-colors hover:border-(--border-strong)"
            >
              <h3 className="text-base font-semibold tracking-[-0.02em] text-(--ink)">
                {track.title}
              </h3>
              <p className="mt-2 text-sm text-(--muted)">{track.description}</p>
            </article>
          ))}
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
