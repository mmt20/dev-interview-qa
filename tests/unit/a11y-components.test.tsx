// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { HomeContributeSection } from '@/app/[locale]/_components/HomeContributeSection';
import { HeaderNavLinks } from '@/components/layout/HeaderNavLinks';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Kbd } from '@/components/ui/kbd';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { InteractiveDiagram } from '@/features/diagrams';
import { FlashcardDeck, type FlashcardItem, type FlashcardLabels } from '@/features/flashcards';
import { HeaderProgressChip } from '@/features/progress';
import {
  CategoryPrevNextNav,
  CategoryQuestionList,
  CategorySidebarList,
  CodeBlock,
  FallbackBanner,
  MobileCategoryDrawer,
  MobileTrackTopicsDrawer,
  QuestionActionsMenu,
  ReferencesList,
  SavedQuestionsList,
  TrackCategoryGrid,
  TrackContinueCta,
  TrackTopicsSidebar,
} from '@/features/study';
import enDict from '@/lib/i18n/dictionaries/en.json';
import type { InteractiveDiagramSpec } from '@/schemas/diagram.schema';

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
});

afterEach(() => {
  cleanup();
});

const SAMPLE_SPEC: InteractiveDiagramSpec = {
  schemaVersion: 1,
  id: 'sample-flow',
  title: { en: 'Sample Flow', ar: 'تدفق تجريبي' },
  ariaLabel: { en: 'Sample flow diagram', ar: 'مخطط تدفق تجريبي' },
  lanes: [
    {
      id: 'lane-1',
      label: { en: 'Execution', ar: 'التنفيذ' },
      steps: [
        {
          id: 'step-0',
          title: { en: 'Start', ar: 'البداية' },
          explanation: { en: 'First step runs.', ar: 'الخطوة الأولى تعمل.' },
        },
        {
          id: 'step-1',
          title: { en: 'Finish', ar: 'النهاية' },
          explanation: { en: 'Second step completes.', ar: 'الخطوة الثانية تكتمل.' },
        },
      ],
    },
  ],
  scene: {
    kind: 'primitives',
    viewBox: { width: 440, height: 120 },
    elements: [
      {
        kind: 'node',
        id: 'n1',
        x: 10,
        y: 20,
        w: 100,
        h: 40,
        rx: 7,
        label: 'Start',
        tone: 'c1',
        mono: true,
        activeSteps: [0],
      },
      {
        kind: 'arrow',
        id: 'a1',
        d: 'M110 40 H200',
        animateDot: true,
        activeSteps: [1],
      },
    ],
  },
};

const FLASHCARD_LABELS: FlashcardLabels = {
  trackAll: 'All tracks',
  categoryAll: 'All categories',
  levelAll: 'All levels',
  unlearnedOnly: 'Unlearned only',
  savedOnly: 'Saved only',
  savedCount: 'Saved',
  saveBookmark: 'Save',
  savedBookmark: 'Saved',
  practiceSaved: 'Practice saved',
  flipHint: 'Click to flip',
  showAnswer: 'Show answer',
  stillLearning: 'Still learning',
  knowIt: 'Know it',
  reviewMissed: 'Review missed',
  restart: 'Restart',
  emptyDeck: 'Empty',
  sessionComplete: 'Done',
  viewQuestion: 'Open question',
  boxLabel: 'Box',
  shortcutsHint: 'Space flip',
  knownCount: 'Known',
  learningCount: 'Learning',
  progressLabel: 'Card',
  seniorInsight: 'Senior Insight',
  resetFilters: 'Reset filters',
  previousCard: 'Previous',
  nextCard: 'Next',
  deckBreakdown: 'Deck mastery',
  boxNew: 'New',
  boxReviewing: 'Reviewing',
  boxMastered: 'Mastered',
  sessionStats: 'This session',
  shortcutsTitle: 'Shortcuts',
  shortcutFlip: 'Flip card',
  shortcutNavigate: 'Prev / Next',
  promptLabel: 'Question',
  answerLabel: 'Answer',
  hideAnswer: 'Show question',
  detailedAnswer: 'Detailed explanation',
  loadingDetails: 'Loading detailed answer...',
  followUps: 'Follow-up questions',
  levelNames: { junior: 'Junior', mid: 'Mid', senior: 'Senior' },
};

const SAMPLE_CARDS: FlashcardItem[] = [
  {
    id: 'fe-js-closure',
    track: 'frontend',
    trackTitle: 'Frontend',
    category: 'javascript',
    categoryTitle: 'JavaScript',
    slug: 'closure',
    level: 'mid',
    title: 'Closure',
    summary: 'An inner function retains access to its outer lexical scope.',
    seniorInsight: 'Closures capture references to bindings, not frozen values.',
    followUps: ['What causes a stale closure in React?'],
    contentLocale: 'en',
    contentDir: 'ltr',
    hasArabicTranslation: true,
  },
];

describe('component interactions and accessibility', () => {
  it('renders InteractiveDiagram with step switching and zero axe violations', async () => {
    const { container } = render(
      <InteractiveDiagram
        spec={SAMPLE_SPEC}
        locale="en"
        labels={{ label: 'Diagram', play: 'Play', pause: 'Pause' }}
      />,
    );
    expect(screen.getByText('1. Start')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /2\s*Finish/i }));
    expect(screen.getByText('Second step completes.')).toBeInTheDocument();
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('renders FlashcardDeck with 3D flip, detailed answer, Senior Insight, Leitner breakdown, and zero axe violations', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => '# Closure\n\n## Code Example\n\n```js\nfunction demo() {}\n```\n',
    });
    vi.stubGlobal('fetch', fetchMock);

    const onRateCard = vi.fn();
    const onToggleBookmark = vi.fn();
    const { container } = render(
      <FlashcardDeck
        cards={SAMPLE_CARDS}
        locale="en"
        labels={FLASHCARD_LABELS}
        learned={{}}
        leitnerBoxes={{}}
        bookmarks={{ 'fe-js-closure': true }}
        onRateCard={onRateCard}
        onToggleBookmark={onToggleBookmark}
      />,
    );
    expect(container.querySelector('.flashcard-inner')).toHaveAttribute('data-flipped', 'false');
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /unlearned only/i })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('button', { name: /saved only/i })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByText('Deck mastery')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /know it/i })).toBeNull();
    expect(screen.getByRole('button', { name: /show answer\s*space/i })).toBeInTheDocument();

    let results = await axe(container);
    expect(results.violations).toHaveLength(0);

    fireEvent.keyDown(window, { key: ' ' });
    expect(container.querySelector('.flashcard-inner')).toHaveAttribute('data-flipped', 'true');
    expect(
      screen.getByText('An inner function retains access to its outer lexical scope.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Closures capture references to bindings, not frozen values.'),
    ).toBeInTheDocument();
    expect(screen.getByText('What causes a stale closure in React?')).toBeInTheDocument();
    await vi.waitFor(() => {
      expect(screen.getByText('Detailed explanation')).toBeInTheDocument();
      expect(screen.getByText('function demo() {}')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /know it/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /still learning/i })).toBeInTheDocument();

    results = await axe(container);
    expect(results.violations).toHaveLength(0);

    fireEvent.keyDown(window, { key: '2' });
    expect(onRateCard).toHaveBeenCalledWith('fe-js-closure', 1);
    vi.unstubAllGlobals();
  });

  it('renders FallbackBanner and ReferencesList with zero axe violations', async () => {
    const { container } = render(
      <div>
        <FallbackBanner
          title="المحتوى باللغة الإنجليزية"
          body="الإجابة معروضة بالإنجليزية."
          translateCta="ترجم على GitHub"
          folderCta="مجلد السؤال"
          contentRelativeDir="content/backend/api/demo"
        />
        <ReferencesList
          heading="References"
          references={[
            {
              title: 'MDN Web Docs',
              url: 'https://developer.mozilla.org/',
              type: 'official-docs',
            },
          ]}
          typeLabels={{
            'official-docs': 'Official Docs',
            spec: 'Spec',
            paper: 'Paper',
            article: 'Article',
            book: 'Book',
          }}
        />
      </div>,
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'MDN Web Docs' })).toBeInTheDocument();
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('renders official shadcn/ui Dialog and Sheet with accessible roles', () => {
    const { unmount } = render(
      <Dialog open onOpenChange={vi.fn()}>
        <DialogContent>
          <DialogTitle>Search dialog</DialogTitle>
          <p>Dialog body</p>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole('dialog', { name: 'Search dialog' })).toBeInTheDocument();
    unmount();

    render(
      <Sheet open onOpenChange={vi.fn()}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Mobile navigation</SheetTitle>
          </SheetHeader>
          <nav aria-label="Sheet links">
            <a href="#frontend">Frontend</a>
          </nav>
        </SheetContent>
      </Sheet>,
    );
    expect(screen.getByRole('dialog', { name: 'Mobile navigation' })).toBeInTheDocument();
  });

  it('delegates ThemeToggle clicks to theme-storage and persists data-theme', () => {
    document.documentElement.dataset.theme = 'dark';
    window.localStorage.removeItem('theme');
    render(<ThemeToggle label="Toggle color theme" lightLabel="Light" darkLabel="Dark" />);
    fireEvent.click(screen.getByRole('button', { name: 'Light' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.getItem('theme')).toBe('light');
    fireEvent.click(screen.getByRole('button', { name: 'Dark' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(window.localStorage.getItem('theme')).toBe('dark');
  });

  it('renders official shadcn/ui primitives (Card, Button, Badge, Kbd, Progress, Select) with zero axe violations', async () => {
    const { container } = render(
      <div>
        <Card>
          <CardHeader>
            <CardTitle>Study Card</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <Button variant="pill">Start</Button>
              <Badge variant="brand">Diagram</Badge>
              <Kbd>/</Kbd>
            </div>
            <Progress value={42} aria-label="Overall progress" />
            <Select defaultValue="all">
              <SelectTrigger aria-label="Filter track">
                <SelectValue>All tracks</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All tracks</SelectItem>
                <SelectItem value="frontend">Frontend</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>,
    );

    expect(container.querySelectorAll('[data-slot="progress-track"]')).toHaveLength(1);
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('renders QuestionActionsMenu with Copy Markdown split control and sr-only status', async () => {
    const { container } = render(
      <QuestionActionsMenu
        title="Closure"
        trackTitle="Frontend"
        categoryTitle="JavaScript"
        canonicalUrl="https://dev-interview-qa.example.com/en/frontend/javascript/closure"
        markdownPath="/md/en/frontend/javascript/closure.md"
        labels={{
          copyMarkdown: 'Copy Markdown',
          markdownCopied: 'Markdown copied',
          markdownFailed: 'Copy failed',
          moreActions: 'More question actions',
          viewMarkdown: 'View as Markdown',
          openInChatGpt: 'Open in ChatGPT',
          openInClaude: 'Open in Claude',
        }}
      />,
    );

    expect(screen.getByRole('button', { name: /copy markdown/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /more question actions/i })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveClass('sr-only');
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('announces copy failure in QuestionActionsMenu when markdown fetch fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, text: async () => '' });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <QuestionActionsMenu
        title="Closure"
        trackTitle="Frontend"
        categoryTitle="JavaScript"
        canonicalUrl="https://dev-interview-qa.example.com/en/frontend/javascript/closure"
        markdownPath="/md/en/frontend/javascript/closure.md"
        labels={{
          copyMarkdown: 'Copy Markdown',
          markdownCopied: 'Markdown copied',
          markdownFailed: 'Copy failed',
          moreActions: 'More question actions',
          viewMarkdown: 'View as Markdown',
          openInChatGpt: 'Open in ChatGPT',
          openInClaude: 'Open in Claude',
        }}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /copy markdown/i }));
    await vi.waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Copy failed');
    });

    fetchMock.mockRejectedValueOnce(new Error('network down'));
    fireEvent.click(screen.getByRole('button', { name: /copy markdown/i }));
    await vi.waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Copy failed');
    });

    vi.unstubAllGlobals();
  });

  it('retries failed flashcard detailed answer fetches instead of caching errors', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503, text: async () => '' })
      .mockResolvedValueOnce({
        ok: true,
        text: async () => '# Event Loop\n\n## Details\n\nRecovered explanation.\n',
      });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <FlashcardDeck
        cards={[
          {
            id: 'fe-js-event-loop-retry',
            track: 'frontend',
            trackTitle: 'Frontend',
            category: 'javascript',
            categoryTitle: 'JavaScript',
            slug: 'event-loop-retry-test',
            level: 'senior',
            title: 'Event Loop',
            summary: 'Coordinates microtasks and macrotasks.',
            contentLocale: 'en',
            contentDir: 'ltr',
            hasArabicTranslation: true,
          },
        ]}
        locale="en"
        labels={{
          ...FLASHCARD_LABELS,
          detailsError: 'Could not load details.',
          retryDetails: 'Retry',
        }}
        learned={{}}
        leitnerBoxes={{}}
        onRateCard={vi.fn()}
      />,
    );

    fireEvent.keyDown(window, { key: ' ' });
    await vi.waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Could not load details.');
    });

    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    await vi.waitFor(() => {
      expect(screen.getByText('Recovered explanation.')).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
  });

  it('renders CodeBlock with sibling live region, copies text, never disables button, and passes axe', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const { container } = render(
      <CodeBlock
        data-language="ts"
        labels={{ copyCode: 'Copy code', copied: 'Copied', copyFailed: 'Copy failed' }}
      >
        <code>const answer = 42;</code>
      </CodeBlock>,
    );

    const button = screen.getByRole('button', { name: /copy code \(ts\)/i });
    const status = screen.getByRole('status');
    expect(button.contains(status)).toBe(false);

    // jsdom does not implement innerText cleanly; provide it for the pre element
    const pre = container.querySelector('pre');
    if (pre) {
      Object.defineProperty(pre, 'innerText', {
        configurable: true,
        value: 'const answer = 42;',
      });
    }

    fireEvent.click(button);
    await vi.waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('const answer = 42;');
      expect(status).toHaveTextContent('Copied');
    });
    expect(button).not.toBeDisabled();

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('renders CategoryQuestionList with inline search, reset empty state, sibling toggle buttons, and zero axe violations', async () => {
    const onToggleLearned = vi.fn();
    const onToggleBookmark = vi.fn();
    const { container } = render(
      <CategoryQuestionList
        items={[
          {
            id: 'fe-js-closure',
            orderIndex: 1,
            track: 'frontend',
            category: 'javascript',
            slug: 'closure',
            level: 'mid',
            title: 'Closure',
            summary: 'Inner function retains outer lexical scope.',
            tags: ['scope', 'mid', 'functions'],
            contentLocale: 'en',
            contentDir: 'ltr',
            hasDiagram: true,
            showUntranslatedBadge: false,
            readMinutes: 2,
          },
          {
            id: 'fe-js-hoisting',
            orderIndex: 2,
            track: 'frontend',
            category: 'javascript',
            slug: 'hoisting',
            level: 'junior',
            title: 'Hoisting',
            summary: 'Declarations are processed before execution.',
            tags: ['execution-context'],
            contentLocale: 'en',
            contentDir: 'ltr',
            hasDiagram: false,
            showUntranslatedBadge: false,
            readMinutes: 1,
          },
        ]}
        locale="en"
        labels={{
          allLevels: 'All levels',
          unlearnedOnly: 'Unlearned only',
          savedOnly: 'Saved only',
          saveAction: 'Save for review',
          unsaveAction: 'Remove from saved',
          learnedBadge: 'Learned',
          showing: 'Showing',
          searchPlaceholder: 'Filter questions in this category...',
          searchAriaLabel: 'Filter questions in this category',
          emptyFiltered: 'No questions match the current filters.',
          resetFilters: 'Reset filters',
          markLearnedAction: 'Mark as learned',
          unmarkLearnedAction: 'Mark as unlearned',
          levels: { junior: 'Junior', mid: 'Mid', senior: 'Senior' },
          diagramBadge: 'Diagram',
          untranslatedBadge: 'EN',
          minRead: 'min read',
        }}
        learned={{ 'fe-js-closure': true }}
        bookmarks={{ 'fe-js-hoisting': true }}
        onToggleLearned={onToggleLearned}
        onToggleBookmark={onToggleBookmark}
      />,
    );

    const unmarkBtn = screen.getByRole('button', { name: /mark as unlearned: closure/i });
    expect(unmarkBtn).toHaveAttribute('aria-pressed', 'true');
    expect(unmarkBtn.closest('a')).toBeNull();
    fireEvent.click(unmarkBtn);
    expect(onToggleLearned).toHaveBeenCalledWith('fe-js-closure');

    const unsaveBtn = screen.getByRole('button', { name: /remove from saved: hoisting/i });
    expect(unsaveBtn).toHaveAttribute('aria-pressed', 'true');
    expect(unsaveBtn.closest('a')).toBeNull();
    fireEvent.click(unsaveBtn);
    expect(onToggleBookmark).toHaveBeenCalledWith('fe-js-hoisting');

    const savedFilterBtn = screen.getByRole('button', { name: /saved only/i });
    expect(savedFilterBtn).toHaveAttribute('aria-pressed', 'false');

    // Duplicate level tag ('mid') is excluded next to the Mid LevelBadge
    expect(screen.queryByText('mid')).toBeNull();
    expect(screen.getByText('2 min read')).toBeInTheDocument();
    expect(screen.getByText('1 min read')).toBeInTheDocument();
    // Empty level filter pill ('Senior 0') is disabled
    expect(screen.getByRole('button', { name: /senior/i })).toBeDisabled();
    // Unlearned only is rendered as a button toggle
    expect(screen.getByRole('button', { name: /unlearned only/i })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);

    const searchInput = screen.getByRole('searchbox', {
      name: /filter questions in this category/i,
    });
    fireEvent.change(searchInput, { target: { value: 'hoisting' } });
    expect(screen.getByRole('link', { name: /hoisting/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /closure/i })).toBeNull();

    fireEvent.change(searchInput, { target: { value: 'zzzz-no-match' } });
    expect(screen.getByText(/no questions match the current filters/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(screen.getByRole('link', { name: /closure/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /hoisting/i })).toBeInTheDocument();
  });

  it('renders CategorySidebarList and MobileCategoryDrawer with active link, level filter, learned count, and zero axe violations', async () => {
    const sidebarItems = [
      {
        id: 'fe-js-closure',
        orderIndex: 1,
        level: 'mid' as const,
        href: '/en/frontend/javascript/closure',
        title: 'Closure',
        contentLocale: 'en' as const,
        contentDir: 'ltr' as const,
      },
      {
        id: 'fe-js-event-loop',
        orderIndex: 2,
        level: 'senior' as const,
        href: '/en/frontend/javascript/event-loop',
        title: 'Event Loop',
        contentLocale: 'en' as const,
        contentDir: 'ltr' as const,
      },
    ];
    const levelLabels = { junior: 'Junior', mid: 'Mid', senior: 'Senior' };

    const sidebarLabels = {
      nav: 'In this category',
      learned: 'Learned',
      all: 'All',
      allLevelsAria: 'All levels',
      levels: levelLabels,
    };

    const { container, unmount } = render(
      <CategorySidebarList
        items={sidebarItems}
        currentQuestionId="fe-js-event-loop"
        categoryTitle="JavaScript"
        categoryHref="/en/frontend/javascript"
        labels={sidebarLabels}
        learned={{ 'fe-js-closure': true }}
      />,
    );

    expect(screen.getByText('1/2')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /event loop/i })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: /closure/i })).toHaveTextContent(/learned/i);
    expect(screen.getByRole('button', { name: /junior/i })).toBeDisabled();

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);

    fireEvent.click(screen.getByRole('button', { name: /mid/i }));
    expect(screen.getByRole('link', { name: /closure/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /event loop/i })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /^all/i }));
    expect(screen.getByRole('link', { name: /event loop/i })).toBeInTheDocument();
    unmount();

    render(
      <MobileCategoryDrawer
        locale="en"
        items={sidebarItems}
        currentQuestionId="fe-js-event-loop"
        questionIndex={2}
        categoryTitle="JavaScript"
        categoryHref="/en/frontend/javascript"
        triggerLabel="In this category"
        openAriaLabel="Browse category questions"
        labels={sidebarLabels}
        learned={{ 'fe-js-closure': true }}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /browse category questions: javascript/i }));
    const dialog = screen.getByRole('dialog', { name: 'In this category' });
    expect(dialog).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: /closure/i }));
    expect(screen.queryByRole('dialog', { name: 'In this category' })).toBeNull();
  });

  it('renders HeaderNavLinks with 3 track links, active aria-current state, and zero axe violations', async () => {
    const { container } = render(
      <HeaderNavLinks
        locale="en"
        currentPathname="/en/frontend/javascript"
        labels={{
          frontend: 'Frontend',
          backend: 'Backend',
          devops: 'DevOps',
        }}
      />,
    );

    expect(screen.getAllByRole('link')).toHaveLength(3);
    expect(screen.getByRole('link', { name: 'Frontend' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Backend' })).not.toHaveAttribute('aria-current');
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('renders HeaderProgressChip as unified Flashcards study pill with active state and zero axe violations', async () => {
    const { container } = render(
      <HeaderProgressChip
        href="/en/flashcards"
        label="Flashcards"
        currentPathname="/en/flashcards"
        questionIds={['fe-js-closure', 'fe-js-event-loop']}
        completedLabel="completed"
      />,
    );

    const link = screen.getByRole('link', { name: 'Flashcards — 0 / 2 completed' });
    expect(link).toHaveAttribute('href', '/en/flashcards');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveTextContent('Flashcards');
    expect(link).toHaveTextContent('0/2');
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('renders TrackContinueCta and TrackCategoryGrid with smart CTA, topic filter, diagrams toggle, single progress tracks, and zero axe violations', async () => {
    const targets = [
      { id: 'fe-js-closure', href: '/en/frontend/javascript/closure', title: 'Closure' },
      { id: 'fe-js-event-loop', href: '/en/frontend/javascript/event-loop', title: 'Event Loop' },
    ];

    const { unmount } = render(
      <TrackContinueCta
        questions={targets}
        learned={{}}
        startLabel="Start studying"
        continueLabel="Continue studying"
        reviewLabel="Review track"
      />,
    );
    expect(screen.getByRole('link', { name: 'Start studying' })).toHaveAttribute(
      'href',
      '/en/frontend/javascript/closure',
    );
    unmount();

    const { unmount: unmountContinue } = render(
      <TrackContinueCta
        questions={targets}
        learned={{ 'fe-js-closure': true }}
        startLabel="Start studying"
        continueLabel="Continue studying"
        reviewLabel="Review track"
      />,
    );
    expect(screen.getByRole('link', { name: 'Continue studying' })).toHaveAttribute(
      'href',
      '/en/frontend/javascript/event-loop',
    );
    unmountContinue();

    const { container } = render(
      <TrackCategoryGrid
        items={[
          {
            slug: 'javascript',
            orderIndex: 1,
            href: '/en/frontend/javascript',
            title: 'JavaScript',
            questionCount: 2,
            questionIds: ['fe-js-closure', 'fe-js-event-loop'],
            diagramCount: 2,
            levels: { junior: 0, mid: 1, senior: 1 },
            previewTitles: ['Closure', 'Event Loop'],
            contentLocale: 'en',
            contentDir: 'ltr',
          },
          {
            slug: 'css',
            orderIndex: 2,
            href: '/en/frontend/css',
            title: 'CSS',
            questionCount: 1,
            questionIds: ['fe-css-grid'],
            diagramCount: 0,
            levels: { junior: 1, mid: 0, senior: 0 },
            previewTitles: ['CSS Grid vs Flexbox'],
            contentLocale: 'en',
            contentDir: 'ltr',
          },
        ]}
        learned={{ 'fe-css-grid': true }}
        labels={{
          searchPlaceholder: 'Filter categories or topics...',
          searchAriaLabel: 'Filter categories in this track',
          all: 'All',
          withDiagrams: 'With diagrams',
          incomplete: 'Incomplete',
          showing: 'Showing',
          empty: 'No categories match the current filters.',
          reset: 'Reset filters',
          completed: 'completed',
          questions: 'questions',
          comingSoon: 'Coming soon',
          diagrams: 'diagrams',
          diagramSingular: 'diagram',
        }}
      />,
    );

    expect(container.querySelectorAll('[data-slot="progress-track"]')).toHaveLength(2);
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);

    fireEvent.click(screen.getByRole('button', { name: /with diagrams/i }));
    expect(screen.getByRole('link', { name: /javascript/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /css/i })).toBeNull();

    const search = screen.getByRole('searchbox', { name: /filter categories in this track/i });
    fireEvent.change(search, { target: { value: 'Closure' } });
    expect(screen.getByRole('link', { name: /javascript/i })).toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'zzzz-no-match' } });
    expect(screen.getByText(/no categories match/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(screen.getByRole('link', { name: /css/i })).toBeInTheDocument();
  });

  it('renders CategoryPrevNextNav with sibling links and fallbackTrack and zero axe violations', async () => {
    const { container, rerender } = render(
      <CategoryPrevNextNav
        prev={{ href: '/en/frontend/security', title: 'Security', questionCount: 9 }}
        next={{ href: '/en/frontend/tooling', title: 'Tooling', questionCount: 4 }}
        prevLabel="Previous category"
        nextLabel="Next category"
        questionsLabel="questions"
        ariaLabel="Category pagination"
      />,
    );

    expect(screen.getByRole('link', { name: /security/i })).toHaveAttribute(
      'href',
      '/en/frontend/security',
    );
    expect(screen.getByRole('link', { name: /tooling/i })).toHaveAttribute(
      'href',
      '/en/frontend/tooling',
    );
    let results = await axe(container);
    expect(results.violations).toHaveLength(0);

    rerender(
      <CategoryPrevNextNav
        prev={null}
        next={{
          href: '/en/backend/databases-storage',
          title: 'Databases & Storage',
          questionCount: 5,
        }}
        prevLabel="Previous category"
        nextLabel="Next category"
        questionsLabel="questions"
        ariaLabel="Category pagination"
        fallbackTrack={{
          href: '/en/backend',
          title: 'Backend',
          label: 'Back to track',
          categoryCount: 5,
          categoriesLabel: 'categories',
        }}
      />,
    );
    expect(screen.getByRole('link', { name: /back to track/i })).toHaveAttribute(
      'href',
      '/en/backend',
    );
    expect(screen.getByRole('link', { name: /databases & storage/i })).toHaveAttribute(
      'href',
      '/en/backend/databases-storage',
    );
    results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('renders TrackTopicsSidebar and MobileTrackTopicsDrawer with active state, learned counts, and zero axe violations', async () => {
    const topicItems = [
      {
        slug: 'http-api-design',
        orderIndex: 1,
        href: '/en/backend/http-api-design',
        title: 'HTTP & API Design',
        questionCount: 2,
        questionIds: ['be-api-1', 'be-api-2'],
        diagramCount: 0,
      },
      {
        slug: 'databases-storage',
        orderIndex: 2,
        href: '/en/backend/databases-storage',
        title: 'Databases & Storage',
        questionCount: 1,
        questionIds: ['be-db-1'],
        diagramCount: 1,
      },
    ];

    const trackSidebarLabels = {
      nav: 'Track topics',
      completed: 'completed',
    };

    const { container } = render(
      <div>
        <TrackTopicsSidebar
          items={topicItems}
          currentCategorySlug="http-api-design"
          trackTitle="Backend"
          trackHref="/en/backend"
          labels={trackSidebarLabels}
          learned={{ 'be-api-1': true, 'be-db-1': true }}
        />
        <MobileTrackTopicsDrawer
          locale="en"
          items={topicItems}
          currentCategorySlug="http-api-design"
          currentCategoryTitle="HTTP & API Design"
          currentIndex={1}
          trackTitle="Backend"
          trackHref="/en/backend"
          triggerLabel="Track topics"
          openAriaLabel="Browse track topics"
          labels={trackSidebarLabels}
          learned={{ 'be-api-1': true, 'be-db-1': true }}
        />
      </div>,
    );

    const activeLink = screen.getByRole('link', { name: /http & api design/i });
    expect(activeLink).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('2/3')).toBeInTheDocument();
    expect(activeLink).toHaveTextContent('1/2');

    let results = await axe(container);
    expect(results.violations).toHaveLength(0);

    fireEvent.click(screen.getByRole('button', { name: /browse track topics: backend/i }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    results = await axe(dialog);
    expect(results.violations).toHaveLength(0);
  });

  it('renders SavedQuestionsList empty state and multi-track filtered list with zero axe violations', async () => {
    const onToggleLearned = vi.fn();
    const onToggleBookmark = vi.fn();
    const tracks = [
      { slug: 'frontend', title: 'Frontend', href: '/en/frontend' },
      { slug: 'backend', title: 'Backend', href: '/en/backend' },
    ];
    const items = [
      {
        id: 'fe-js-closure',
        track: 'frontend',
        trackTitle: 'Frontend',
        category: 'javascript',
        categoryTitle: 'JavaScript',
        slug: 'closure',
        level: 'mid' as const,
        title: 'Closure',
        summary: 'Inner function retains outer scope.',
        tags: ['scope'],
        contentLocale: 'en' as const,
        contentDir: 'ltr' as const,
        hasDiagram: true,
        showUntranslatedBadge: false,
        readMinutes: 2,
      },
      {
        id: 'be-api-rate-limit',
        track: 'backend',
        trackTitle: 'Backend',
        category: 'http-api-design',
        categoryTitle: 'HTTP & API Design',
        slug: 'api-rate-limiting-strategies',
        level: 'senior' as const,
        title: 'API Rate Limiting Strategies',
        summary: 'Token bucket and sliding window algorithms.',
        tags: ['redis'],
        contentLocale: 'en' as const,
        contentDir: 'ltr' as const,
        hasDiagram: false,
        showUntranslatedBadge: false,
        readMinutes: 3,
      },
    ];

    const sharedProps = {
      items,
      tracks,
      locale: 'en' as const,
      labels: {
        allTracks: 'All tracks',
        allLevels: 'All levels',
        showing: 'Showing',
        searchPlaceholder: 'Filter saved questions...',
        searchAriaLabel: 'Filter saved questions',
        emptyTitle: 'No saved questions yet',
        emptyBody: 'Bookmark any question while studying.',
        emptyFiltered: 'No saved questions match.',
        resetFilters: 'Reset filters',
        practiceSaved: 'Practice saved in Flashcards',
        markLearnedAction: 'Mark as learned',
        unmarkLearnedAction: 'Mark as unlearned',
        learnedBadge: 'Learned',
        unsaveAction: 'Remove from saved',
        diagramBadge: 'Diagram',
        untranslatedBadge: 'EN',
        minRead: 'min read',
        levels: { junior: 'Junior', mid: 'Mid', senior: 'Senior' },
      },
    };

    const { container, rerender } = render(
      <SavedQuestionsList {...sharedProps} learned={{}} bookmarks={{}} />,
    );
    expect(screen.getByText('No saved questions yet')).toBeInTheDocument();
    let results = await axe(container);
    expect(results.violations).toHaveLength(0);

    rerender(
      <SavedQuestionsList
        {...sharedProps}
        learned={{ 'fe-js-closure': true }}
        bookmarks={{ 'fe-js-closure': true, 'be-api-rate-limit': true }}
        onToggleLearned={onToggleLearned}
        onToggleBookmark={onToggleBookmark}
      />,
    );

    expect(screen.getByRole('link', { name: /practice saved in flashcards/i })).toHaveAttribute(
      'href',
      '/en/flashcards?saved=1',
    );
    expect(screen.getByRole('link', { name: /closure/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /api rate limiting/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /backend/i }));
    expect(screen.queryByRole('link', { name: /closure/i })).toBeNull();
    expect(screen.getByRole('link', { name: /api rate limiting/i })).toBeInTheDocument();
    // Track-scoped level counts: Backend only has Senior saved, so Mid is disabled.
    expect(screen.getByRole('button', { name: /^mid\s*0$/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /^senior\s*1$/i })).not.toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /remove from saved: api rate limiting/i }));
    expect(onToggleBookmark).toHaveBeenCalledWith('be-api-rate-limit');

    results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('renders HomeContributeSection with contribution paths, live badge, license links, and zero axe violations', async () => {
    const { container } = render(
      <HomeContributeSection untranslatedCount={36} labels={enDict.contribute} />,
    );

    expect(screen.getByText('36 need Arabic')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /add an interview question/i })).toHaveAttribute(
      'href',
      expect.stringContaining('issues/new?template=new-question.yml'),
    );
    expect(screen.getByRole('link', { name: /translate to arabic/i })).toHaveAttribute(
      'href',
      expect.stringContaining('issues/new?template=translation.yml'),
    );
    expect(screen.getByRole('link', { name: /design or improve a diagram/i })).toHaveAttribute(
      'href',
      expect.stringContaining('issues/new?template=diagram.yml'),
    );
    expect(screen.getByRole('link', { name: /contributing guide/i })).toHaveAttribute(
      'href',
      expect.stringContaining('CONTRIBUTING.md'),
    );
    expect(screen.getByRole('link', { name: /code & ui: mit/i })).toHaveAttribute(
      'href',
      'https://opensource.org/licenses/MIT',
    );
    expect(screen.getByRole('link', { name: /content & diagrams: cc by 4\.0/i })).toHaveAttribute(
      'href',
      'https://creativecommons.org/licenses/by/4.0/',
    );

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});
