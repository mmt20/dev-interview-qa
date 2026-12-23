'use client';

import { useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button';
import type { Locale } from '@/config/locales';
import { pickLocalized } from '@/lib/i18n';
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
  const flattened = useMemo(
    () =>
      spec.lanes.flatMap((lane) =>
        lane.steps.map((step, localIdx) => ({ step, localNumber: localIdx + 1 })),
      ),
    [spec.lanes],
  );
  const { currentStep, isPaused, prefersReducedMotion, selectStep, togglePause } =
    useDiagramPlayback(flattened.length, figureRef);

  const activeEntry = flattened[currentStep] ?? flattened[0];
  const activeTitle = activeEntry ? pickLocalized(activeEntry.step.title, locale) : '';
  const activeExplanation = activeEntry ? pickLocalized(activeEntry.step.explanation, locale) : '';

  const ariaLabel = pickLocalized(spec.ariaLabel, locale);

  const laneEntries = useMemo(
    () =>
      spec.lanes.reduce<
        Array<{ lane: InteractiveDiagramSpec['lanes'][number]; startIndex: number }>
      >((acc, lane) => {
        const prev = acc[acc.length - 1];
        const startIndex = prev ? prev.startIndex + prev.lane.steps.length : 0;
        return [...acc, { lane, startIndex }];
      }, []),
    [spec.lanes],
  );

  return (
    <figure ref={figureRef} className="dg" aria-label={ariaLabel}>
      <div className="dgt">
        <span className="dgn">{labels.label}</span>
        <Button variant="outline" size="sm" onClick={togglePause}>
          {isPaused ? labels.play : labels.pause}
        </Button>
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
