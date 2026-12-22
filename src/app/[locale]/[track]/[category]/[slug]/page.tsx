import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ComponentType } from 'react';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { InteractiveDiagram, MermaidDiagram, SanitizedSvgScene } from '@/features/diagrams';
import { MarkLearnedButton } from '@/features/progress';
import {
  Breadcrumbs,
  Callout,
  EditOnGitHub,
  FallbackBanner,
  FollowUpsList,
  PrevNextNav,
  ReferencesList,
  SeniorInsightBox,
} from '@/features/study';
import { getAllQuestionParams, resolveQuestion } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { compileQuestionMdx } from '@/lib/mdx/compile';
import { buildQuestionJsonLd, buildQuestionMetadata } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllQuestionParams();
}

interface QuestionPageProps {
  params: Promise<{ locale: string; track: string; category: string; slug: string }>;
}

export async function generateMetadata({ params }: QuestionPageProps): Promise<Metadata> {
  const { locale, track, category, slug } = await params;
  if (!isLocale(locale)) return {};
  const question = resolveQuestion(locale, track, category, slug);
  if (!question) return {};
  return buildQuestionMetadata(question);
}

export default async function QuestionPage({ params }: QuestionPageProps) {
  const { locale, track, category, slug } = await params;
  if (!isLocale(locale)) notFound();

  const question = resolveQuestion(locale, track, category, slug);
  if (!question) notFound();

  const dict = getDictionary(locale);
  const trackTitle = (locale === 'ar' && question.track.title.ar) || question.track.title.en;
  const catTitle = (locale === 'ar' && question.category.title.ar) || question.category.title.en;

  const mdxComponents: Record<string, ComponentType<Record<string, unknown>>> = {
    Callout: (props) => (
      <Callout
        variant={props.variant === 'tip' || props.variant === 'warning' ? props.variant : 'info'}
        title={typeof props.title === 'string' ? props.title : undefined}
      >
        {props.children as React.ReactNode}
      </Callout>
    ),
    InteractiveDiagram: (props) => {
      const file = typeof props.file === 'string' ? props.file : '';
      const spec = question.diagrams.interactive[file];
      if (!spec) return null;
      return (
        <InteractiveDiagram spec={spec} locale={question.uiLocale} labels={dict.study.diagram} />
      );
    },
    SvgDiagram: (props) => {
      const file = typeof props.file === 'string' ? props.file : '';
      const sanitizedSvg = question.diagrams.svg[file];
      if (!sanitizedSvg) return null;
      return (
        <SanitizedSvgScene
          sanitizedSvg={sanitizedSvg}
          caption={typeof props.caption === 'string' ? props.caption : undefined}
        />
      );
    },
    MermaidDiagram: (props) => {
      const file = typeof props.file === 'string' ? props.file : '';
      const definition = question.diagrams.mermaid[file];
      if (!definition) return null;
      return (
        <MermaidDiagram
          definition={definition}
          diagramId={`${question.meta.id}-${file}`}
          caption={typeof props.caption === 'string' ? props.caption : undefined}
        />
      );
    },
  };

  const MdxArticle = await compileQuestionMdx(question.mdxBody, mdxComponents);
  const jsonLd = buildQuestionJsonLd(question, question.category);
  const editFile = question.contentLocale === 'ar' ? 'ar.mdx' : 'en.mdx';

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <Breadcrumbs
        items={[
          { label: dict.study.home, href: `/${locale}` },
          { label: trackTitle, href: `/${locale}/${question.track.slug}` },
          {
            label: catTitle,
            href: `/${locale}/${question.track.slug}/${question.category.slug}`,
          },
          { label: question.frontmatter.title },
        ]}
      />

      <header className="mb-8 space-y-4 border-b border-(--border) pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <LevelBadge level={question.meta.level} label={dict.levels[question.meta.level]} />
            {question.meta.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-(--border) px-2 py-0.5 font-mono text-[0.65rem] text-(--muted)"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <MarkLearnedButton
              questionId={question.meta.id}
              markLabel={dict.progress.markLearned}
              learnedLabel={dict.progress.learned}
            />
            <EditOnGitHub
              label={dict.study.editOnGitHub}
              contentRelativeDir={question.contentRelativeDir}
              filename={editFile}
            />
          </div>
        </div>
        <h1 className="text-3xl leading-[1.15] font-semibold tracking-tighter text-(--ink) sm:text-4xl">
          {question.frontmatter.title}
        </h1>
      </header>

      {question.isFallback ? (
        <FallbackBanner
          title={dict.study.fallbackBanner.title}
          body={dict.study.fallbackBanner.body}
          translateCta={dict.study.fallbackBanner.translateCta}
          folderCta={dict.study.fallbackBanner.folderCta}
          contentRelativeDir={question.contentRelativeDir}
        />
      ) : null}

      <article lang={question.contentLocale} dir={question.contentDir} className="mdx-prose">
        <MdxArticle />
      </article>

      <SeniorInsightBox
        heading={dict.study.seniorInsight}
        insight={question.frontmatter.seniorInsight}
        lang={question.contentLocale}
        dir={question.contentDir}
      />

      <FollowUpsList
        heading={dict.study.followUps}
        items={question.frontmatter.followUps}
        lang={question.contentLocale}
        dir={question.contentDir}
      />

      <ReferencesList
        heading={dict.study.references}
        references={question.meta.references}
        typeLabels={dict.study.referenceTypes}
      />

      <PrevNextNav
        locale={locale}
        prev={question.prev}
        next={question.next}
        prevLabel={dict.study.previous}
        nextLabel={dict.study.next}
      />
    </div>
  );
}
