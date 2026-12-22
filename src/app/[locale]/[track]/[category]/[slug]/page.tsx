import { ArrowLeft, Clock, Layers } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ComponentType } from 'react';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MarkLearnedButton } from '@/features/progress';
import {
  Breadcrumbs,
  Callout,
  CodeBlock,
  EditOnGitHub,
  FallbackBanner,
  FollowUpsList,
  PrevNextNav,
  QuestionActionsMenu,
  ReferencesList,
  SeniorInsightBox,
  TableOfContents,
  type TocHeading,
} from '@/features/study';
import { SITE_CONFIG } from '@/config/site';
import { getAllQuestionParams, getCategoryBySlug, resolveQuestion } from '@/lib/content';
import { getDictionary, isLocale } from '@/lib/i18n';
import { compileQuestionMdxWithToc } from '@/lib/mdx/compile';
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

function estimateReadingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export default async function QuestionPage({ params }: QuestionPageProps) {
  const { locale, track, category, slug } = await params;
  if (!isLocale(locale)) notFound();

  const question = resolveQuestion(locale, track, category, slug);
  if (!question) notFound();

  const dict = getDictionary(locale);
  const trackTitle = (locale === 'ar' && question.track.title.ar) || question.track.title.en;
  const catTitle = (locale === 'ar' && question.category.title.ar) || question.category.title.en;
  const readMinutes = estimateReadingMinutes(question.mdxBody);

  const categoryData = getCategoryBySlug(track, category);
  const questionIndex = categoryData
    ? categoryData.questions.findIndex((q) => q.id === question.meta.id) + 1
    : 0;
  const categoryTotal = categoryData?.questions.length ?? 0;

  const hasInteractive = Object.keys(question.diagrams.interactive).length > 0;
  const hasSvg = Object.keys(question.diagrams.svg).length > 0;
  const hasMermaid = Object.keys(question.diagrams.mermaid).length > 0;

  const mdxComponents: Record<string, ComponentType<Record<string, unknown>>> = {
    Callout: function CalloutSlot(props: Record<string, unknown>) {
      return (
        <Callout
          variant={props.variant === 'tip' || props.variant === 'warning' ? props.variant : 'info'}
          title={typeof props.title === 'string' ? props.title : undefined}
        >
          {props.children as React.ReactNode}
        </Callout>
      );
    },
  };

  if (hasInteractive) {
    const { InteractiveDiagram } =
      await import('@/features/diagrams/components/InteractiveDiagram');
    mdxComponents.InteractiveDiagram = function InteractiveDiagramSlot(
      props: Record<string, unknown>,
    ) {
      const file = typeof props.file === 'string' ? props.file : '';
      const spec = question.diagrams.interactive[file];
      if (!spec) return null;
      return (
        <InteractiveDiagram spec={spec} locale={question.uiLocale} labels={dict.study.diagram} />
      );
    };
  }

  if (hasSvg) {
    const { SanitizedSvgScene } =
      await import('@/features/diagrams/renderers/svg/SanitizedSvgScene');
    mdxComponents.SvgDiagram = function SvgDiagramSlot(props: Record<string, unknown>) {
      const file = typeof props.file === 'string' ? props.file : '';
      const sanitizedSvg = question.diagrams.svg[file];
      if (!sanitizedSvg) return null;
      return (
        <SanitizedSvgScene
          sanitizedSvg={sanitizedSvg}
          caption={typeof props.caption === 'string' ? props.caption : undefined}
        />
      );
    };
  }

  if (hasMermaid) {
    const { MermaidDiagram } = await import('@/features/diagrams/renderers/mermaid/MermaidDiagram');
    mdxComponents.MermaidDiagram = function MermaidDiagramSlot(props: Record<string, unknown>) {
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
    };
  }

  const codeLabels = {
    copyCode: dict.study.copyCode,
    copied: dict.study.copied,
    copyFailed: dict.study.copyFailed,
  };

  function CodeBlockSlot(props: Record<string, unknown>) {
    return <CodeBlock labels={codeLabels} {...props} />;
  }

  const { Component: MdxArticle, headings } = await compileQuestionMdxWithToc(
    question.mdxBody,
    mdxComponents,
    CodeBlockSlot,
  );

  const tocItems: TocHeading[] = [
    ...headings,
    { id: 'senior-insight-heading', text: dict.study.seniorInsight },
    ...(question.frontmatter.followUps.length > 0
      ? [{ id: 'follow-ups-heading', text: dict.study.followUps }]
      : []),
    ...(question.meta.references.length > 0
      ? [{ id: 'references-heading', text: dict.study.references }]
      : []),
  ];

  const jsonLd = buildQuestionJsonLd(question, question.category);
  const editFile = question.contentLocale === 'ar' ? 'ar.mdx' : 'en.mdx';

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_240px] xl:gap-12">
      <div className="min-w-0 max-w-[74ch]">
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

        <header className="mb-8 space-y-4 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <LevelBadge level={question.meta.level} label={dict.levels[question.meta.level]} />
            <Badge variant="outline" className="text-[0.64rem]">
              <Clock className="size-3" aria-hidden="true" />
              <span>
                {readMinutes} {dict.study.minRead}
              </span>
            </Badge>
            {question.meta.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[0.64rem]">
                {tag}
              </Badge>
            ))}
          </div>

          <h1 className="text-3xl leading-[1.12] font-semibold tracking-tighter text-foreground sm:text-4xl">
            {question.frontmatter.title}
          </h1>

          <p
            lang={question.contentLocale}
            dir={question.contentDir}
            className="max-w-2xl text-base leading-relaxed text-muted-foreground"
          >
            {question.frontmatter.summary}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <MarkLearnedButton
              questionId={question.meta.id}
              markLabel={dict.progress.markLearned}
              learnedLabel={dict.progress.learned}
            />
            <QuestionActionsMenu
              title={question.frontmatter.title}
              trackTitle={trackTitle}
              categoryTitle={catTitle}
              canonicalUrl={`${SITE_CONFIG.baseUrl}/${locale}/${question.track.slug}/${question.category.slug}/${question.slug}`}
              markdownPath={`/md/${locale}/${question.track.slug}/${question.category.slug}/${question.slug}.md`}
              labels={{
                copyMarkdown: dict.study.copyMarkdown,
                markdownCopied: dict.study.markdownCopied,
                markdownFailed: dict.study.markdownFailed,
                moreActions: dict.study.moreActions,
                viewMarkdown: dict.study.viewMarkdown,
                openInChatGpt: dict.study.openInChatGpt,
                openInClaude: dict.study.openInClaude,
              }}
            />
            <EditOnGitHub
              label={dict.study.editOnGitHub}
              contentRelativeDir={question.contentRelativeDir}
              filename={editFile}
            />
          </div>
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

      <aside className="hidden xl:block">
        <div className="sticky top-24 space-y-6">
          <TableOfContents heading={dict.study.onThisPage} items={tocItems} />
          <Separator />
          <div className="space-y-3 rounded-lg border border-border bg-card p-4">
            {categoryTotal > 0 ? (
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.05em] text-muted-foreground">
                {dict.study.questionLabel} {questionIndex} {dict.study.ofLabel} {categoryTotal}
              </p>
            ) : null}
            <MarkLearnedButton
              questionId={question.meta.id}
              markLabel={dict.progress.markLearned}
              learnedLabel={dict.progress.learned}
            />
            <div className="space-y-1.5 border-t border-border pt-3 text-xs">
              <Link
                href={`/${locale}/${question.track.slug}/${question.category.slug}`}
                className="flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="size-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
                <span className="truncate">
                  {dict.study.backToCategory} {catTitle}
                </span>
              </Link>
              <Link
                href={`/${locale}/flashcards?track=${question.track.slug}&category=${question.category.slug}`}
                className="flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
              >
                <Layers className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{dict.tracks.practiceFlashcards}</span>
              </Link>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
