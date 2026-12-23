import type { FlashcardLabels } from '@/features/flashcards';
import type { BackupModalLabels } from '@/features/progress';
import type {
  CategoryQuestionListLabels,
  CategorySidebarLabels,
  SavedQuestionsListLabels,
  TrackCategoryGridLabels,
  TrackTopicsSidebarLabels,
} from '@/features/study';
import type { Dictionary } from '@/lib/i18n';

export function buildBackupModalLabels(dict: Dictionary): BackupModalLabels {
  return {
    exportJson: dict.progress.exportJson,
    importJson: dict.progress.importJson,
    mergeMode: dict.progress.mergeMode,
    replaceMode: dict.progress.replaceMode,
    replaceConfirm: dict.progress.replaceConfirm,
    applyImport: dict.progress.applyImport,
    pruneArchived: dict.progress.pruneArchived,
    previewTitle: dict.progress.previewTitle,
    validIdsLabel: dict.progress.validIdsLabel,
    newlyLearnedLabel: dict.progress.newlyLearnedLabel,
    newlyBookmarkedLabel: dict.progress.newlyBookmarkedLabel,
    boxUpgradesLabel: dict.progress.boxUpgradesLabel,
    normalizedLabel: dict.progress.normalizedLabel,
    archivedLabel: dict.progress.archivedLabel,
    invalidFile: dict.progress.invalidFile,
    futureVersionError: dict.progress.futureVersionError,
    close: dict.progress.close,
    importSuccess: dict.progress.importSuccess,
  };
}

export function buildFlashcardLabels(dict: Dictionary): FlashcardLabels {
  return {
    trackAll: dict.flashcards.trackAll,
    categoryAll: dict.flashcards.categoryAll,
    levelAll: dict.flashcards.levelAll,
    unlearnedOnly: dict.flashcards.unlearnedOnly,
    savedOnly: dict.flashcards.savedOnly,
    savedCount: dict.flashcards.savedCount,
    saveBookmark: dict.progress.saveBookmark,
    savedBookmark: dict.progress.savedBookmark,
    practiceSaved: dict.flashcards.practiceSaved,
    viewAllSaved: dict.flashcards.viewAllSaved,
    flipHint: dict.flashcards.flipHint,
    showAnswer: dict.flashcards.showAnswer,
    stillLearning: dict.flashcards.stillLearning,
    knowIt: dict.flashcards.knowIt,
    reviewMissed: dict.flashcards.reviewMissed,
    restart: dict.flashcards.restart,
    emptyDeck: dict.flashcards.emptyDeck,
    sessionComplete: dict.flashcards.sessionComplete,
    viewQuestion: dict.flashcards.viewQuestion,
    boxLabel: dict.flashcards.boxLabel,
    shortcutsHint: dict.flashcards.shortcutsHint,
    knownCount: dict.flashcards.knownCount,
    learningCount: dict.flashcards.learningCount,
    progressLabel: dict.flashcards.progressLabel,
    seniorInsight: dict.study.seniorInsight,
    resetFilters: dict.filters.resetFilters,
    previousCard: dict.flashcards.previousCard,
    nextCard: dict.flashcards.nextCard,
    deckBreakdown: dict.flashcards.deckBreakdown,
    boxNew: dict.flashcards.boxNew,
    boxReviewing: dict.flashcards.boxReviewing,
    boxMastered: dict.flashcards.boxMastered,
    sessionStats: dict.flashcards.sessionStats,
    shortcutsTitle: dict.flashcards.shortcutsTitle,
    shortcutFlip: dict.flashcards.shortcutFlip,
    shortcutNavigate: dict.flashcards.shortcutNavigate,
    promptLabel: dict.flashcards.promptLabel,
    answerLabel: dict.flashcards.answerLabel,
    hideAnswer: dict.flashcards.hideAnswer,
    detailedAnswer: dict.flashcards.detailedAnswer,
    loadingDetails: dict.flashcards.loadingDetails,
    detailsError: dict.flashcards.detailsError,
    retryDetails: dict.flashcards.retryDetails,
    followUps: dict.flashcards.followUps,
    levelNames: dict.levels,
  };
}

export function buildCategoryQuestionListLabels(dict: Dictionary): CategoryQuestionListLabels {
  return {
    allLevels: dict.filters.allLevels,
    unlearnedOnly: dict.filters.unlearnedOnly,
    savedOnly: dict.filters.savedOnly,
    saveAction: dict.filters.saveAction,
    unsaveAction: dict.filters.unsaveAction,
    learnedBadge: dict.filters.learnedBadge,
    showing: dict.filters.showingLabel,
    searchPlaceholder: dict.filters.searchPlaceholder,
    searchAriaLabel: dict.filters.searchAriaLabel,
    emptyFiltered: dict.filters.emptyFiltered,
    resetFilters: dict.filters.resetFilters,
    markLearnedAction: dict.filters.markLearnedAction,
    unmarkLearnedAction: dict.filters.unmarkLearnedAction,
    levels: dict.levels,
    diagramBadge: dict.study.diagramBadge,
    untranslatedBadge: dict.study.untranslatedBadge,
    minRead: dict.study.minRead,
  };
}

export function buildSavedQuestionsListLabels(dict: Dictionary): SavedQuestionsListLabels {
  return {
    allTracks: dict.saved.allTracks,
    allLevels: dict.filters.allLevels,
    showing: dict.filters.showingLabel,
    searchPlaceholder: dict.saved.searchPlaceholder,
    searchAriaLabel: dict.saved.searchAriaLabel,
    emptyTitle: dict.saved.emptyTitle,
    emptyBody: dict.saved.emptyBody,
    emptyFiltered: dict.saved.emptyFiltered,
    resetFilters: dict.filters.resetFilters,
    practiceSaved: dict.saved.practiceSavedFlashcards,
    markLearnedAction: dict.filters.markLearnedAction,
    unmarkLearnedAction: dict.filters.unmarkLearnedAction,
    learnedBadge: dict.filters.learnedBadge,
    unsaveAction: dict.filters.unsaveAction,
    diagramBadge: dict.study.diagramBadge,
    untranslatedBadge: dict.study.untranslatedBadge,
    minRead: dict.study.minRead,
    levels: dict.levels,
  };
}

export function buildTrackCategoryGridLabels(dict: Dictionary): TrackCategoryGridLabels {
  return {
    searchPlaceholder: dict.tracks.filterCategoriesPlaceholder,
    searchAriaLabel: dict.tracks.filterCategoriesAriaLabel,
    all: dict.tracks.allCategories,
    withDiagrams: dict.tracks.withDiagrams,
    incomplete: dict.tracks.incompleteOnly,
    showing: dict.tracks.categoriesShowing,
    empty: dict.tracks.emptyFilteredCategories,
    reset: dict.filters.resetFilters,
    completed: dict.progress.completed,
    questions: dict.tracks.questionsLabel,
    comingSoon: dict.tracks.comingSoon,
    diagrams: dict.tracks.diagramsLabel,
    diagramSingular: dict.tracks.diagramSingular,
    levelShort: {
      junior: dict.tracks.levelJuniorShort,
      mid: dict.tracks.levelMidShort,
      senior: dict.tracks.levelSeniorShort,
    },
  };
}

export function buildCategorySidebarLabels(dict: Dictionary): CategorySidebarLabels {
  return {
    nav: dict.study.categoryQuestions,
    learned: dict.progress.learned,
    all: dict.search.allTracks,
    allLevelsAria: dict.filters.allLevels,
    levels: dict.levels,
  };
}

export function buildTrackTopicsSidebarLabels(dict: Dictionary): TrackTopicsSidebarLabels {
  return {
    nav: dict.tracks.trackTopics,
    completed: dict.progress.completed,
  };
}
