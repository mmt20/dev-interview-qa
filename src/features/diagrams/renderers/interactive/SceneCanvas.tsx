import type { SceneElement } from '@/schemas/diagram.schema';
import {
  isStepActive,
  renderArrowElement,
  renderFrameElement,
  renderNodeElement,
} from './scene-element-renderers';

interface SceneCanvasProps {
  diagramId: string;
  viewBox: { width: number; height: number };
  elements: SceneElement[];
  currentStep: number;
  prefersReducedMotion: boolean;
}

export function SceneCanvas({
  diagramId,
  viewBox,
  elements,
  currentStep,
  prefersReducedMotion,
}: SceneCanvasProps) {
  const markerId = `ah-${diagramId}`;

  return (
    <svg
      viewBox={`0 0 ${viewBox.width} ${viewBox.height}`}
      aria-hidden="true"
      className="block h-auto w-full"
    >
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--diagram-stroke)" />
        </marker>
      </defs>

      {elements.map((el) => {
        if (el.kind === 'connector') {
          return <path key={el.id} d={el.d} className="conn" />;
        }
        if (el.kind === 'label') {
          const active = isStepActive(el.activeSteps, currentStep);
          return (
            <text
              key={el.id}
              x={el.x}
              y={el.y}
              textAnchor={el.anchor}
              className={`m${active ? ' on' : ''}`}
            >
              {el.text}
            </text>
          );
        }
        if (el.kind === 'frame') {
          return renderFrameElement(el, currentStep);
        }
        if (el.kind === 'node') {
          return renderNodeElement(el, currentStep);
        }
        return renderArrowElement(el, currentStep, markerId, prefersReducedMotion);
      })}
    </svg>
  );
}
