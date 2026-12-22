// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { InteractiveDiagram } from '@/features/diagrams';
import { FlashcardDeck, type FlashcardItem, type FlashcardLabels } from '@/features/flashcards';
import { FallbackBanner, ReferencesList } from '@/features/study';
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

  it('renders FlashcardDeck with flip + rate keyboard flow and zero axe violations', async () => {
    const onRateCard = vi.fn();
    const { container } = render(
      <FlashcardDeck
        cards={SAMPLE_CARDS}
        locale="en"
        labels={FLASHCARD_LABELS}
        learned={{}}
        leitnerBoxes={{}}
        onRateCard={onRateCard}
      />,
    );
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);

    fireEvent.keyDown(window, { key: ' ' });
    expect(
      screen.getByText('An inner function retains access to its outer lexical scope.'),
    ).toBeInTheDocument();
    fireEvent.keyDown(window, { key: '2' });
    expect(onRateCard).toHaveBeenCalledWith('fe-js-closure', 1);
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

  it('renders ModalDialog as native <dialog> without redundant ARIA modal attributes', () => {
    const onClose = vi.fn();
    render(
      <ModalDialog open onClose={onClose} ariaLabel="Search dialog">
        <p>Dialog body</p>
      </ModalDialog>,
    );
    const dialog = screen.getByLabelText('Search dialog');
    expect(dialog.tagName).toBe('DIALOG');
    expect(dialog).not.toHaveAttribute('role');
    expect(dialog).not.toHaveAttribute('aria-modal');
    expect(dialog).toHaveAttribute('closedby', 'any');
  });

  it('delegates ThemeToggle clicks to theme-storage and persists data-theme', () => {
    document.documentElement.dataset.theme = 'dark';
    window.localStorage.removeItem('theme');
    render(<ThemeToggle label="Toggle color theme" lightLabel="Light" darkLabel="Dark" />);
    fireEvent.click(screen.getByRole('button', { name: 'Toggle color theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.getItem('theme')).toBe('light');
  });
});
