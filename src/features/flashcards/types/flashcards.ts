import type { DifficultyLevel } from '@/types/content';

export type RatingChoice = 'learning' | 'know';

export interface FlashcardItem {
  id: string;
  track: string;
  trackTitle: string;
  category: string;
  categoryTitle: string;
  slug: string;
  level: DifficultyLevel;
  title: string;
  summary: string;
  contentLocale: 'en' | 'ar';
  contentDir: 'ltr' | 'rtl';
  hasArabicTranslation: boolean;
}

export interface FlashcardFilterState {
  track: string;
  category: string;
  level: string;
  unlearnedOnly: boolean;
}

export interface FlashcardLabels {
  trackAll: string;
  categoryAll: string;
  levelAll: string;
  unlearnedOnly: string;
  flipHint: string;
  showAnswer: string;
  stillLearning: string;
  knowIt: string;
  reviewMissed: string;
  restart: string;
  emptyDeck: string;
  sessionComplete: string;
  viewQuestion: string;
  boxLabel: string;
  shortcutsHint: string;
  knownCount: string;
  learningCount: string;
  progressLabel: string;
  levelNames: Record<DifficultyLevel, string>;
}
