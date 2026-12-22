'use client';

import { useRef } from 'react';
import type { Locale } from '@/config/locales';
import type { InteractiveDiagramSpec } from '@/schemas/diagram.schema';
import { useDiagramPlayback } from '../hooks/useDiagramPlayback';
import { SceneCanvas } from '../renderers/interactive/SceneCanvas';
import { StepChipLane } from './StepChipLane';

interface DiagramLabels {
  label: string;
  play: string;
  pause: string;
}

interface InteractiveDiagramProps {
  spec: InteractiveDiagramSpec;
  locale: Locale;
  labels: DiagramLabels;
}

export function InteractiveDiagram({ spec, locale, labels }: InteractiveDiagramProps) {
  const figureRef = useRef<HTMLElement>(null);
  const flattened = spec.lanes.flatMap((lane) =>
    lane.steps.map((step, localIdx) => ({ step, localNumber: localIdx + 1 })),
  );
  const { currentStep, isPaused, prefersReducedMotion, selectStep, togglePause } =
    useDiagramPlayback(flattened.length, figureRef);

  const activeEntry = flattened[currentStep] ?? flattened[0];
  const activeTitle = activeEntry
    ? (locale === 'ar' && activeEntry.step.title.ar) || activeEntry.step.title.en
    : '';
  const activeExplanation = activeEntry
    ? (locale === 'ar' && activeEntry.step.explanation.ar) || activeEntry.step.explanation.en
    : '';

  const ariaLabel = (locale === 'ar' && spec.ariaLabel.ar) || spec.ariaLabel.en;

  const laneEntries = spec.lanes.reduce<
    Array<{ lane: (typeof spec.lanes)[number]; startIndex: number }>
  >((acc, lane) => {
    const prev = acc[acc.length - 1];
    const startIndex = prev ? prev.startIndex + prev.lane.steps.length : 0;
    return [...acc, { lane, startIndex }];
  }, []);

  return (
    <figure ref={figureRef} className="dg" aria-label={ariaLabel}>
      <div className="dgt">
        <span className="dgn">{labels.label}</span>
        <button
          type="button"
          onClick={togglePause}
          className="cursor-pointer rounded-md border border-(--border-strong) bg-transparent px-3 py-1 text-xs font-medium text-(--ink) transition-colors hover:bg-(--surface-hover)"
        >
          {isPaused ? labels.play : labels.pause}
        </button>
      </div>

      {spec.scene.kind === 'primitives' ? (
        <div className="dgv" dir="ltr" aria-hidden="true">
          <SceneCanvas
            diagramId={spec.id}
            viewBox={spec.scene.viewBox}
            elements={spec.scene.elements}
            currentStep={currentStep}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>
      ) : null}

      <div className="dgl">
        {laneEntries.map(({ lane, startIndex }) => (
          <StepChipLane
            key={lane.id}
            lane={lane}
            startIndex={startIndex}
            currentStep={currentStep}
            locale={locale}
            onSelectStep={selectStep}
          />
        ))}
      </div>

      {activeEntry ? (
        <div className="dgx" aria-live={isPaused ? 'polite' : 'off'}>
          <b>
            {activeEntry.localNumber}. {activeTitle}
          </b>
          <p>{activeExplanation}</p>
        </div>
      ) : null}
    </figure>
  );
}
