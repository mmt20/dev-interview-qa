import type { ComponentType, ReactNode } from 'react';
import { Callout } from '@/features/study';
import type { ResolvedQuestion } from '@/lib/content';
import type { Dictionary } from '@/lib/i18n';

export async function buildQuestionMdxComponents(
  question: ResolvedQuestion,
  dict: Dictionary,
): Promise<Record<string, ComponentType<Record<string, unknown>>>> {
  const hasInteractive = Object.keys(question.diagrams.interactive).length > 0;
  const hasSvg = Object.keys(question.diagrams.svg).length > 0;
  const hasMermaid = Object.keys(question.diagrams.mermaid).length > 0;

  const mdxComponents: Record<string, ComponentType<Record<string, unknown>>> = {
    Callout: function CalloutSlot(props: Record<string, unknown>) {
      return (
        <Callout
          variant={props.variant === 'tip' || props.variant === 'warning' ? props.variant : 'info'}
          title={typeof props.title === 'string' ? props.title : undefined}
        >
          {props.children as ReactNode}
        </Callout>
      );
    },
  };

  if (hasInteractive) {
    const { InteractiveDiagram } =
      await import('@/features/diagrams/components/InteractiveDiagram');
    mdxComponents.InteractiveDiagram = function InteractiveDiagramSlot(
      props: Record<string, unknown>,
    ) {
      const file = typeof props.file === 'string' ? props.file : '';
      const spec = question.diagrams.interactive[file];
      if (!spec) return null;
      return (
        <InteractiveDiagram spec={spec} locale={question.uiLocale} labels={dict.study.diagram} />
      );
    };
  }

  if (hasSvg) {
    const { SanitizedSvgScene } =
      await import('@/features/diagrams/renderers/svg/SanitizedSvgScene');
    mdxComponents.SvgDiagram = function SvgDiagramSlot(props: Record<string, unknown>) {
      const file = typeof props.file === 'string' ? props.file : '';
      const sanitizedSvg = question.diagrams.svg[file];
      if (!sanitizedSvg) return null;
      return (
        <SanitizedSvgScene
          sanitizedSvg={sanitizedSvg}
          caption={typeof props.caption === 'string' ? props.caption : undefined}
        />
      );
    };
  }

  if (hasMermaid) {
    const { MermaidDiagram } = await import('@/features/diagrams/renderers/mermaid/MermaidDiagram');
    mdxComponents.MermaidDiagram = function MermaidDiagramSlot(props: Record<string, unknown>) {
      const file = typeof props.file === 'string' ? props.file : '';
      const definition = question.diagrams.mermaid[file];
      if (!definition) return null;
      return (
        <MermaidDiagram
          definition={definition}
          diagramId={`${question.meta.id}-${file}`}
          caption={typeof props.caption === 'string' ? props.caption : undefined}
        />
      );
    };
  }

  return mdxComponents;
}
