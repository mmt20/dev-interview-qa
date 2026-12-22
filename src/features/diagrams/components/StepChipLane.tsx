import type { Locale } from '@/config/locales';
import type { DiagramLane } from '@/schemas/diagram.schema';

interface StepChipLaneProps {
  lane: DiagramLane;
  startIndex: number;
  currentStep: number;
  locale: Locale;
  onSelectStep: (index: number) => void;
}

export function StepChipLane({
  lane,
  startIndex,
  currentStep,
  locale,
  onSelectStep,
}: StepChipLaneProps) {
  const laneLabel = lane.label ? (locale === 'ar' && lane.label.ar) || lane.label.en : null;

  return (
    <div className="dgr">
      {laneLabel ? <div className="dgn">{laneLabel}</div> : null}
      <div className="dgs">
        {lane.steps.map((step, localIdx) => {
          const flatIndex = startIndex + localIdx;
          const isActive = flatIndex === currentStep;
          const title = (locale === 'ar' && step.title.ar) || step.title.en;

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onSelectStep(flatIndex)}
              aria-current={isActive ? 'step' : undefined}
              className={`dgc${isActive ? ' on' : ''}`}
            >
              <i>{localIdx + 1}</i>
              <span>{title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
