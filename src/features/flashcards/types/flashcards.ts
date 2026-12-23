import type { DifficultyLevel } from '@/types/content';

export type RatingChoice = 'learning' | 'know';
export type CardNavDirection = 'next' | 'prev' | 'none';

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
  seniorInsight?: string;
  followUps?: string[];
  contentLocale: 'en' | 'ar';
  contentDir: 'ltr' | 'rtl';
  hasArabicTranslation: boolean;
}

export interface FlashcardFilterState {
  track: string;
  category: string;
  level: string;
  unlearnedOnly: boolean;
  savedOnly: boolean;
}

export interface FlashcardLabels {
  trackAll: string;
  categoryAll: string;
  levelAll: string;
  unlearnedOnly: string;
  savedOnly: string;
  savedCount: string;
  saveBookmark: string;
  savedBookmark: string;
  practiceSaved: string;
  viewAllSaved?: string;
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
  seniorInsight: string;
  resetFilters: string;
  previousCard: string;
  nextCard: string;
  deckBreakdown: string;
  boxNew: string;
  boxReviewing: string;
  boxMastered: string;
  sessionStats: string;
  shortcutsTitle: string;
  shortcutFlip: string;
  shortcutNavigate: string;
  promptLabel: string;
  answerLabel: string;
  hideAnswer: string;
  detailedAnswer: string;
  loadingDetails: string;
  detailsError?: string;
  retryDetails?: string;
  followUps: string;
  levelNames: Record<DifficultyLevel, string>;
}
