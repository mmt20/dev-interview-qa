import type { ComponentType } from 'react';
import type { Locale } from '@/config/locales';
import {
  FallbackBanner,
  FollowUpsList,
  PrevNextNav,
  ReferencesList,
  SeniorInsightBox,
} from '@/features/study';
import type { ResolvedQuestion } from '@/lib/content';
import type { Dictionary } from '@/lib/i18n';

interface QuestionArticleSectionsProps {
  locale: Locale;
  question: ResolvedQuestion;
  MdxArticle: ComponentType;
  studyDict: Dictionary['study'];
}

export function QuestionArticleSections({
  locale,
  question,
  MdxArticle,
  studyDict,
}: QuestionArticleSectionsProps) {
  return (
    <>
      {question.isFallback ? (
        <FallbackBanner
          title={studyDict.fallbackBanner.title}
          body={studyDict.fallbackBanner.body}
          translateCta={studyDict.fallbackBanner.translateCta}
          folderCta={studyDict.fallbackBanner.folderCta}
          contentRelativeDir={question.contentRelativeDir}
        />
      ) : null}

      <article lang={question.contentLocale} dir={question.contentDir} className="mdx-prose">
        <MdxArticle />
      </article>

      <SeniorInsightBox
        heading={studyDict.seniorInsight}
        insight={question.frontmatter.seniorInsight}
        lang={question.contentLocale}
        dir={question.contentDir}
      />

      <FollowUpsList
        heading={studyDict.followUps}
        items={question.frontmatter.followUps}
        lang={question.contentLocale}
        dir={question.contentDir}
      />

      <ReferencesList
        heading={studyDict.references}
        references={question.meta.references}
        typeLabels={studyDict.referenceTypes}
      />

      <PrevNextNav
        locale={locale}
        prev={question.prev}
        next={question.next}
        prevLabel={studyDict.previous}
        nextLabel={studyDict.next}
      />
    </>
  );
}
