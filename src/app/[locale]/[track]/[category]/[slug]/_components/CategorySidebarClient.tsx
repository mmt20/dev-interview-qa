'use client';

import type { Locale } from '@/config/locales';
import { useProgress } from '@/features/progress';
import {
  CategorySidebarList,
  MobileCategoryDrawer,
  type CategorySidebarItem,
  type CategorySidebarLabels,
} from '@/features/study';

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
  labels: CategorySidebarLabels;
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
  labels,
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
        labels={labels}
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
      labels={labels}
      learned={learned}
    />
  );
}
