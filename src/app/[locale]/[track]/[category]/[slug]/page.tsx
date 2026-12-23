import { ArrowLeft, Clock, Layers } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ComponentType } from 'react';
import { LevelBadge } from '@/components/shared/LevelBadge';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { BookmarkButton, MarkLearnedButton } from '@/features/progress';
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
  type CategorySidebarItem,
  type TocHeading,
} from '@/features/study';
import { SITE_CONFIG } from '@/config/site';
import {
  estimateReadingMinutes,
  getAllQuestionParams,
  getCategoryBySlug,
  resolveQuestion,
} from '@/lib/content';
import { getDictionary, isLocale, pickLocalized } from '@/lib/i18n';
import { compileQuestionMdxWithToc } from '@/lib/mdx/compile';
import { buildQuestionJsonLd, buildQuestionMetadata } from '@/lib/seo';
import { buildQuestionMarkdownPath, getDisplayTags } from '@/lib/utils/helpers';
import { CategorySidebarClient } from './CategorySidebarClient';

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

function splitLeadParagraph(markdown: string): { lead: string | null; rest: string } {
  const trimmed = markdown.trimStart();
  const match = /^([^\r\n][\s\S]*?)(?:\r?\n\r?\n)([\s\S]*)$/.exec(trimmed);
  if (!match) {
    return { lead: null, rest: markdown };
  }
  const candidate = match[1]?.trim() ?? '';
  if (!candidate || /^(#|```|<|- |\* |\d+\.|>)/.test(candidate)) {
    return { lead: null, rest: markdown };
  }
  return { lead: candidate, rest: match[2] ?? '' };
}

export default async function QuestionPage({ params }: QuestionPageProps) {
  const { locale, track, category, slug } = await params;
  if (!isLocale(locale)) notFound();

  const question = resolveQuestion(locale, track, category, slug);
  if (!question) notFound();

  const dict = getDictionary(locale);
  const trackTitle = pickLocalized(question.track.title, locale);
  const catTitle = pickLocalized(question.category.title, locale);
  const readMinutes = estimateReadingMinutes(question.mdxBody);

  const categoryData = getCategoryBySlug(track, category);
  const categoryHref = `/${locale}/${question.track.slug}/${question.category.slug}`;
  const questionIndex = categoryData
    ? categoryData.questions.findIndex((q) => q.id === question.meta.id) + 1
    : 0;
  const categoryTotal = categoryData?.questions.length ?? 0;

  const sidebarItems: CategorySidebarItem[] = (categoryData?.questions ?? []).map((q, index) => {
    const useAr = locale === 'ar' && q.arFrontmatter !== null;
    const fm = useAr && q.arFrontmatter ? q.arFrontmatter : q.enFrontmatter;
    return {
      id: q.id,
      orderIndex: index + 1,
      level: q.level,
      href: `/${locale}/${q.track}/${q.category}/${q.slug}`,
      title: fm.title,
      contentLocale: useAr ? 'ar' : 'en',
      contentDir: useAr ? 'rtl' : 'ltr',
    };
  });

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

  const { lead, rest } = splitLeadParagraph(question.mdxBody);
  const compiledLead = lead
    ? await compileQuestionMdxWithToc(lead, mdxComponents, CodeBlockSlot)
    : null;
  const LeadArticle = compiledLead?.Component ?? null;

  const { Component: MdxArticle, headings } = await compileQuestionMdxWithToc(
    lead ? rest : question.mdxBody,
    mdxComponents,
    CodeBlockSlot,
  );

  const displayTags = getDisplayTags(question.meta.tags, question.meta.level);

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
    <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[240px_minmax(0,1fr)_220px] xl:gap-10">
      <aside
        aria-label={dict.study.categoryQuestions}
        className="hidden lg:block lg:border-e lg:border-(--border-subtle) lg:pe-5"
      >
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pe-1">
          <CategorySidebarClient
            variant="desktop"
            locale={locale}
            items={sidebarItems}
            currentQuestionId={question.meta.id}
            questionIndex={questionIndex}
            categoryTitle={catTitle}
            categoryHref={categoryHref}
            sectionLabel={dict.study.categoryQuestions}
            openAriaLabel={dict.study.openCategoryQuestions}
            learnedLabel={dict.progress.learned}
            allLabel={dict.search.allTracks}
            allLevelsAriaLabel={dict.filters.allLevels}
            levelLabels={dict.levels}
          />
        </div>
      </aside>

      <div className="min-w-0 max-w-[74ch]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />

        <CategorySidebarClient
          variant="mobile"
          locale={locale}
          items={sidebarItems}
          currentQuestionId={question.meta.id}
          questionIndex={questionIndex}
          categoryTitle={catTitle}
          categoryHref={categoryHref}
          sectionLabel={dict.study.categoryQuestions}
          openAriaLabel={dict.study.openCategoryQuestions}
          learnedLabel={dict.progress.learned}
          allLabel={dict.search.allTracks}
          allLevelsAriaLabel={dict.filters.allLevels}
          levelLabels={dict.levels}
        />

        <Breadcrumbs
          items={[
            { label: dict.study.home, href: `/${locale}` },
            { label: trackTitle, href: `/${locale}/${question.track.slug}` },
            {
              label: catTitle,
              href: categoryHref,
            },
            { label: question.frontmatter.title },
          ]}
        />

        <header className="mb-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h1 className="min-w-0 text-3xl leading-[1.12] font-semibold tracking-tighter text-foreground sm:text-4xl">
              {question.frontmatter.title}
            </h1>

            <div className="ms-auto flex shrink-0 flex-wrap items-center justify-end gap-2 pt-0.5">
              <QuestionActionsMenu
                title={question.frontmatter.title}
                trackTitle={trackTitle}
                categoryTitle={catTitle}
                canonicalUrl={`${SITE_CONFIG.baseUrl}/${locale}/${question.track.slug}/${question.category.slug}/${question.slug}`}
                markdownPath={buildQuestionMarkdownPath(
                  locale,
                  question.track.slug,
                  question.category.slug,
                  question.slug,
                )}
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
          </div>

          {LeadArticle ? (
            <div
              lang={question.contentLocale}
              dir={question.contentDir}
              className="mdx-prose max-w-2xl [&>p]:m-0 [&>p]:text-base [&>p]:leading-relaxed [&>p]:text-muted-foreground"
            >
              <LeadArticle />
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <LevelBadge level={question.meta.level} label={dict.levels[question.meta.level]} />
            <Badge variant="outline" className="text-[0.64rem]">
              <Clock className="size-3" aria-hidden="true" />
              <span>
                {readMinutes} {dict.study.minRead}
              </span>
            </Badge>
            {displayTags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[0.64rem]">
                {tag}
              </Badge>
            ))}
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

        <section
          aria-label={catTitle}
          className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 sm:p-5 xl:hidden"
        >
          <div className="flex flex-wrap items-center gap-3">
            {categoryTotal > 0 ? (
              <span className="font-mono text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {dict.study.questionLabel} {questionIndex} {dict.study.ofLabel} {categoryTotal}
              </span>
            ) : null}
            <div className="flex flex-wrap items-center gap-2">
              <MarkLearnedButton
                questionId={question.meta.id}
                markLabel={dict.progress.markLearned}
                learnedLabel={dict.progress.learned}
              />
              <BookmarkButton
                questionId={question.meta.id}
                saveLabel={dict.progress.saveBookmark}
                savedLabel={dict.progress.savedBookmark}
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={categoryHref}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <ArrowLeft className="size-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
              <span>
                {dict.study.backToCategory} {catTitle}
              </span>
            </Link>
            <Link
              href={`/${locale}/flashcards?track=${question.track.slug}&category=${question.category.slug}`}
              className={buttonVariants({ variant: 'pill', size: 'sm' })}
            >
              <Layers className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{dict.tracks.practiceFlashcards}</span>
            </Link>
          </div>
        </section>
      </div>

      <aside aria-label={dict.study.onThisPage} className="hidden xl:block">
        <div className="sticky top-24 flex h-[calc(100vh-7.5rem)] flex-col justify-between gap-6">
          <div className="min-h-0 flex-1 overflow-y-auto pe-1">
            <TableOfContents heading={dict.study.onThisPage} items={tocItems} />
          </div>
          <div className="shrink-0 space-y-3 rounded-xl border border-border bg-card p-4">
            {categoryTotal > 0 ? (
              <p className="font-mono text-[0.7rem] uppercase tracking-wider text-muted-foreground">
                {dict.study.questionLabel} {questionIndex} {dict.study.ofLabel} {categoryTotal}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2">
              <MarkLearnedButton
                questionId={question.meta.id}
                markLabel={dict.progress.markLearned}
                learnedLabel={dict.progress.learned}
              />
              <BookmarkButton
                questionId={question.meta.id}
                saveLabel={dict.progress.saveBookmark}
                savedLabel={dict.progress.savedBookmark}
              />
            </div>
            <div className="space-y-1.5 border-t border-border pt-3 text-xs">
              <Link
                href={categoryHref}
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
