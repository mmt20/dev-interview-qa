'use client';

import type { Locale } from '@/config/locales';
import { useProgress } from '@/features/progress';
import {
  CategorySidebarList,
  MobileCategoryDrawer,
  type CategorySidebarItem,
} from '@/features/study';
import type { DifficultyLevel } from '@/types/content';

interface CategorySidebarClientProps {
  variant: 'desktop' | 'mobile';
  locale: Locale;
  items: CategorySidebarItem[];
  currentQuestionId: string;
  questionIndex: number;
  categoryTitle: string;
  categoryHref: string;
  sectionLabel: string;
  openAriaLabel: string;
  learnedLabel: string;
  allLabel: string;
  allLevelsAriaLabel: string;
  levelLabels: Record<DifficultyLevel, string>;
}

export function CategorySidebarClient({
  variant,
  locale,
  items,
  currentQuestionId,
  questionIndex,
  categoryTitle,
  categoryHref,
  sectionLabel,
  openAriaLabel,
  learnedLabel,
  allLabel,
  allLevelsAriaLabel,
  levelLabels,
}: CategorySidebarClientProps) {
  const { learned } = useProgress();

  if (variant === 'mobile') {
    return (
      <MobileCategoryDrawer
        locale={locale}
        items={items}
        currentQuestionId={currentQuestionId}
        questionIndex={questionIndex}
        categoryTitle={categoryTitle}
        categoryHref={categoryHref}
        triggerLabel={sectionLabel}
        openAriaLabel={openAriaLabel}
        navLabel={sectionLabel}
        learnedLabel={learnedLabel}
        allLabel={allLabel}
        allLevelsAriaLabel={allLevelsAriaLabel}
        levelLabels={levelLabels}
        learned={learned}
      />
    );
  }

  return (
    <CategorySidebarList
      items={items}
      currentQuestionId={currentQuestionId}
      categoryTitle={categoryTitle}
      categoryHref={categoryHref}
      navLabel={sectionLabel}
      learnedLabel={learnedLabel}
      allLabel={allLabel}
      allLevelsAriaLabel={allLevelsAriaLabel}
      levelLabels={levelLabels}
      learned={learned}
    />
  );
}
