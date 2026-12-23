import { CodeBlock } from '@/features/study';
import type { ResolvedQuestion } from '@/lib/content';
import type { Dictionary } from '@/lib/i18n';
import { compileQuestionMdxWithToc } from '@/lib/mdx/compile';
import { splitLeadParagraph } from '@/lib/mdx/lead-paragraph';
import { buildQuestionMdxComponents } from './buildQuestionMdxComponents';

export async function compileQuestionContent(question: ResolvedQuestion, dict: Dictionary) {
  const mdxComponents = await buildQuestionMdxComponents(question, dict);

  const codeLabels = {
    copyCode: dict.study.copyCode,
    copied: dict.study.copied,
    copyFailed: dict.study.copyFailed,
  };

  function CodeBlockSlot(props: Record<string, unknown>) {
    return <CodeBlock labels={codeLabels} {...props} />;
  }

  const { lead, rest } = splitLeadParagraph(question.mdxBody);
  const compiledLead = lead
    ? await compileQuestionMdxWithToc(lead, mdxComponents, CodeBlockSlot)
    : null;
  const LeadArticle = compiledLead?.Component ?? null;

  const { Component: MdxArticle, headings } = await compileQuestionMdxWithToc(
    lead ? rest : question.mdxBody,
    mdxComponents,
    CodeBlockSlot,
  );

  return { LeadArticle, MdxArticle, headings };
}
