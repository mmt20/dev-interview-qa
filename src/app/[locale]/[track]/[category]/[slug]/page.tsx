import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_CONFIG } from '@/config/site';
import { Breadcrumbs, TableOfContents } from '@/features/study';
import {
  buildQuestionSidebarItems,
  buildQuestionTocItems,
  estimateReadingMinutes,
  getAllQuestionParams,
  getCategoryBySlug,
  resolveQuestion,
} from '@/lib/content';
import { getDictionary, isLocale, pickLocalized } from '@/lib/i18n';
import { buildQuestionJsonLd, buildQuestionMetadata } from '@/lib/seo';
import { buildQuestionMarkdownPath, getDisplayTags } from '@/lib/utils/helpers';
import { CategorySidebarClient } from './_components/CategorySidebarClient';
import { QuestionArticleSections } from './_components/QuestionArticleSections';
import { QuestionHeader } from './_components/QuestionHeader';
import { QuestionProgressCard } from './_components/QuestionProgressCard';
import { compileQuestionContent } from './_lib/compileQuestionContent';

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
  const trackTitle = pickLocalized(question.track.title, locale);
  const catTitle = pickLocalized(question.category.title, locale);
  const readMinutes = estimateReadingMinutes(question.mdxBody);

  const categoryData = getCategoryBySlug(track, category);
  const categoryHref = `/${locale}/${question.track.slug}/${question.category.slug}`;
  const questionIndex = categoryData
    ? categoryData.questions.findIndex((q) => q.id === question.meta.id) + 1
    : 0;
  const categoryTotal = categoryData?.questions.length ?? 0;
  const sidebarItems = buildQuestionSidebarItems(categoryData?.questions ?? [], locale);

  const { LeadArticle, MdxArticle, headings } = await compileQuestionContent(question, dict);
  const displayTags = getDisplayTags(question.meta.tags, question.meta.level);
  const tocItems = buildQuestionTocItems(
    headings,
    {
      seniorInsight: dict.study.seniorInsight,
      followUps: dict.study.followUps,
      references: dict.study.references,
    },
    {
      hasFollowUps: question.frontmatter.followUps.length > 0,
      hasReferences: question.meta.references.length > 0,
    },
  );

  const sidebarProps = {
    locale,
    items: sidebarItems,
    currentQuestionId: question.meta.id,
    questionIndex,
    categoryTitle: catTitle,
    categoryHref,
    sectionLabel: dict.study.categoryQuestions,
    openAriaLabel: dict.study.openCategoryQuestions,
    learnedLabel: dict.progress.learned,
    allLabel: dict.search.allTracks,
    allLevelsAriaLabel: dict.filters.allLevels,
    levelLabels: dict.levels,
  };

  const progressCardProps = {
    questionId: question.meta.id,
    questionIndex,
    categoryTotal,
    categoryTitle: catTitle,
    categoryHref,
    flashcardsHref: `/${locale}/flashcards?track=${question.track.slug}&category=${question.category.slug}`,
    labels: {
      questionLabel: dict.study.questionLabel,
      ofLabel: dict.study.ofLabel,
      backToCategory: dict.study.backToCategory,
      practiceFlashcards: dict.tracks.practiceFlashcards,
      markLearned: dict.progress.markLearned,
      learned: dict.progress.learned,
      saveBookmark: dict.progress.saveBookmark,
      savedBookmark: dict.progress.savedBookmark,
    },
  };

  const jsonLd = buildQuestionJsonLd(question, question.category);

  return (
    <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[240px_minmax(0,1fr)_220px] xl:gap-10">
      <aside
        aria-label={dict.study.categoryQuestions}
        className="hidden lg:block lg:border-e lg:border-(--border-subtle) lg:pe-5"
      >
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pe-1">
          <CategorySidebarClient variant="desktop" {...sidebarProps} />
        </div>
      </aside>

      <div className="min-w-0 max-w-[74ch]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />

        <CategorySidebarClient variant="mobile" {...sidebarProps} />

        <Breadcrumbs
          items={[
            { label: dict.study.home, href: `/${locale}` },
            { label: trackTitle, href: `/${locale}/${question.track.slug}` },
            { label: catTitle, href: categoryHref },
            { label: question.frontmatter.title },
          ]}
        />

        <QuestionHeader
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
          contentRelativeDir={question.contentRelativeDir}
          editFile={question.contentLocale === 'ar' ? 'ar.mdx' : 'en.mdx'}
          contentLocale={question.contentLocale}
          contentDir={question.contentDir}
          level={question.meta.level}
          levelLabel={dict.levels[question.meta.level]}
          readMinutes={readMinutes}
          minReadLabel={dict.study.minRead}
          displayTags={displayTags}
          LeadArticle={LeadArticle}
          actionLabels={{
            copyMarkdown: dict.study.copyMarkdown,
            markdownCopied: dict.study.markdownCopied,
            markdownFailed: dict.study.markdownFailed,
            moreActions: dict.study.moreActions,
            viewMarkdown: dict.study.viewMarkdown,
            openInChatGpt: dict.study.openInChatGpt,
            openInClaude: dict.study.openInClaude,
          }}
          editOnGitHubLabel={dict.study.editOnGitHub}
        />

        <QuestionArticleSections
          locale={locale}
          question={question}
          MdxArticle={MdxArticle}
          studyDict={dict.study}
        />

        <QuestionProgressCard variant="inline" {...progressCardProps} />
      </div>

      <aside aria-label={dict.study.onThisPage} className="hidden xl:block">
        <div className="sticky top-24 flex h-[calc(100vh-7.5rem)] flex-col justify-between gap-6">
          <div className="min-h-0 flex-1 overflow-y-auto pe-1">
            <TableOfContents heading={dict.study.onThisPage} items={tocItems} />
          </div>
          <QuestionProgressCard variant="sidebar" {...progressCardProps} />
        </div>
      </aside>
    </div>
  );
}
