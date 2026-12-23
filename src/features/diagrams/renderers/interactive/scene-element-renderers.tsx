import type { SceneElement } from '@/schemas/diagram.schema';

type FrameElement = Extract<SceneElement, { kind: 'frame' }>;
type NodeElement = Extract<SceneElement, { kind: 'node' }>;
type ArrowElement = Extract<SceneElement, { kind: 'arrow' }>;

export function isStepActive(activeSteps: number[] | undefined, currentStep: number): boolean {
  return Boolean(activeSteps?.includes(currentStep));
}

export function stepAttr(activeSteps: number[] | undefined): string {
  return activeSteps && activeSteps.length > 0 ? activeSteps.join(' ') : '';
}

export function renderFrameElement(el: FrameElement, currentStep: number) {
  const active = isStepActive(el.activeSteps, currentStep);
  const dataS = stepAttr(el.activeSteps);

  if (el.variant === 'window') {
    return (
      <rect key={el.id} className="win" x={el.x} y={el.y} width={el.w} height={el.h} rx={10} />
    );
  }

  if (el.variant === 'browser') {
    return (
      <g key={el.id} data-s={dataS} className={active ? 'on' : undefined}>
        <rect className="p c1" x={el.x} y={el.y} width={el.w} height={el.h} rx={10} />
        <circle className="browser-dot" cx={el.x + 14} cy={el.y + 14} r={3.5} />
        <circle className="browser-dot" cx={el.x + 27} cy={el.y + 14} r={3.5} />
        <circle className="browser-dot" cx={el.x + 40} cy={el.y + 14} r={3.5} />
        <rect
          className="browser-bar"
          x={el.x + 12}
          y={el.y + 32}
          width={Math.max(10, el.w - 24)}
          height={8}
          rx={3}
        />
        <rect
          className="browser-bar"
          x={el.x + 12}
          y={el.y + 50}
          width={Math.max(10, (el.w - 24) * 0.7)}
          height={8}
          rx={3}
        />
        <rect
          className="browser-bar"
          x={el.x + 12}
          y={el.y + 68}
          width={Math.max(10, (el.w - 24) * 0.5)}
          height={8}
          rx={3}
        />
        <text x={el.x + el.w / 2} y={el.y + el.h - 14} textAnchor="middle">
          {el.title ?? 'Browser'}
        </text>
      </g>
    );
  }

  if (el.variant === 'server-rack') {
    return (
      <g key={el.id} data-s={dataS} className={active ? 'on' : undefined}>
        {[0, 1, 2].map((row) => (
          <rect
            key={row}
            className="p c2"
            x={el.x}
            y={el.y + row * 30}
            width={el.w}
            height={26}
            rx={5}
          />
        ))}
        {[0, 1, 2].map((row) => (
          <circle
            key={`led-${row}`}
            className="browser-dot"
            cx={el.x + 12}
            cy={el.y + row * 30 + 13}
            r={3}
          />
        ))}
        <text x={el.x + el.w / 2 + 6} y={el.y + 17} textAnchor="middle">
          {el.title ?? 'Server'}
        </text>
      </g>
    );
  }

  return (
    <g key={el.id} data-s={dataS} className={active ? 'on' : undefined}>
      <rect className="p c1" x={el.x} y={el.y} width={el.w} height={el.h} rx={8} />
      {el.title ? (
        <text className="m" x={el.x + 12} y={el.y + 20}>
          {el.title}
        </text>
      ) : null}
    </g>
  );
}

export function renderNodeElement(el: NodeElement, currentStep: number) {
  const active = isStepActive(el.activeSteps, currentStep);
  const toneClass = el.tone === 'neutral' ? '' : ` ${el.tone}`;
  return (
    <g key={el.id} data-s={stepAttr(el.activeSteps)} className={active ? 'on' : undefined}>
      <rect className={`p${toneClass}`} x={el.x} y={el.y} width={el.w} height={el.h} rx={el.rx} />
      <text
        className={el.mono ? 'mono' : undefined}
        x={el.x + el.w / 2}
        y={el.y + el.h / 2 + 4}
        textAnchor="middle"
      >
        {el.label}
      </text>
    </g>
  );
}

export function renderArrowElement(
  el: ArrowElement,
  currentStep: number,
  markerId: string,
  prefersReducedMotion: boolean,
) {
  const active = isStepActive(el.activeSteps, currentStep);
  return (
    <g key={el.id} data-s={stepAttr(el.activeSteps)} className={active ? 'on' : undefined}>
      <path className="a" d={el.d} markerEnd={`url(#${markerId})`} />
      {el.animateDot && !prefersReducedMotion ? (
        <circle className="dot" r={2.5}>
          <animateMotion dur="1.4s" repeatCount="indefinite" path={el.d} />
        </circle>
      ) : null}
    </g>
  );
}
