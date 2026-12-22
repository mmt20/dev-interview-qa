export type AnswerBlock =
  | { kind: 'heading'; level: 2 | 3; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'code'; lang: string; code: string }
  | { kind: 'list'; ordered: boolean; items: string[] }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'blockquote'; text: string };

const STOP_HEADINGS = new Set(['senior insight', 'follow-up questions', 'references']);

const HEADER_META_PATTERN = /^-\s+\*\*(?:Track|Category|Level|URL):\*\*/i;
const DIAGRAM_PLACEHOLDER_PATTERN =
  /^(?:Interactive diagram available at:|Visual SVG diagram available at:|Diagram available at:)/i;
const TABLE_SEPARATOR_PATTERN = /^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/;

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

export function parseMarkdownAnswer(rawMarkdown: string, summary?: string): AnswerBlock[] {
  const lines = rawMarkdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: AnswerBlock[] = [];
  const normalizedSummary = summary ? normalizeText(summary) : '';

  let idx = 0;
  let skippedFirstSummaryQuote = false;
  let checkedFirstParagraph = false;

  // Skip leading blank lines, generated H1 title, and metadata bullets.
  while (idx < lines.length) {
    const trimmed = lines[idx]?.trim() ?? '';
    if (!trimmed) {
      idx += 1;
      continue;
    }
    if (trimmed.startsWith('# ')) {
      idx += 1;
      continue;
    }
    if (HEADER_META_PATTERN.test(trimmed)) {
      idx += 1;
      continue;
    }
    if (!skippedFirstSummaryQuote && trimmed.startsWith('>')) {
      skippedFirstSummaryQuote = true;
      while (idx < lines.length && (lines[idx]?.trim() ?? '').startsWith('>')) {
        idx += 1;
      }
      continue;
    }
    break;
  }

  while (idx < lines.length) {
    const rawLine = lines[idx] ?? '';
    const trimmed = rawLine.trim();

    if (!trimmed) {
      idx += 1;
      continue;
    }

    // Headings
    const headingMatch = /^(#{2,3})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1]?.length === 3 ? 3 : 2;
      const text = (headingMatch[2] ?? '').trim();
      if (level === 2 && STOP_HEADINGS.has(text.toLowerCase())) {
        break;
      }
      blocks.push({ kind: 'heading', level, text });
      idx += 1;
      continue;
    }

    // Fenced code blocks
    const fenceMatch = /^```([^\s`]*)/.exec(trimmed);
    if (fenceMatch) {
      const lang = (fenceMatch[1] ?? '').trim();
      idx += 1;
      const codeLines: string[] = [];
      while (idx < lines.length && !(lines[idx]?.trim() ?? '').startsWith('```')) {
        codeLines.push(lines[idx] ?? '');
        idx += 1;
      }
      if (idx < lines.length) {
        idx += 1;
      }
      blocks.push({ kind: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    // Markdown tables
    const nextLineTrimmed = lines[idx + 1]?.trim() ?? '';
    if (trimmed.includes('|') && TABLE_SEPARATOR_PATTERN.test(nextLineTrimmed)) {
      const headers = splitTableRow(trimmed);
      idx += 2;
      const rows: string[][] = [];
      while (idx < lines.length) {
        const rowLine = (lines[idx] ?? '').trim();
        if (!rowLine || !rowLine.includes('|')) break;
        rows.push(splitTableRow(rowLine));
        idx += 1;
      }
      blocks.push({ kind: 'table', headers, rows });
      continue;
    }

    // Blockquotes
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (idx < lines.length && (lines[idx]?.trim() ?? '').startsWith('>')) {
        quoteLines.push((lines[idx]?.trim() ?? '').replace(/^>\s?/, ''));
        idx += 1;
      }
      const text = quoteLines.join(' ').trim();
      if (text && !DIAGRAM_PLACEHOLDER_PATTERN.test(text)) {
        blocks.push({ kind: 'blockquote', text });
      }
      continue;
    }

    // Unordered or ordered lists
    if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      const ordered = /^\d+\.\s+/.test(trimmed);
      const itemPattern = ordered ? /^\d+\.\s+/ : /^[-*]\s+/;
      const items: string[] = [];
      while (idx < lines.length) {
        const itemLine = (lines[idx] ?? '').trim();
        if (!itemPattern.test(itemLine)) break;
        items.push(itemLine.replace(itemPattern, '').trim());
        idx += 1;
      }
      if (items.length > 0) {
        blocks.push({ kind: 'list', ordered, items });
      }
      continue;
    }

    // Paragraphs
    const paraLines: string[] = [trimmed];
    idx += 1;
    while (idx < lines.length) {
      const cont = (lines[idx] ?? '').trim();
      if (
        !cont ||
        cont.startsWith('#') ||
        cont.startsWith('```') ||
        cont.startsWith('>') ||
        /^[-*]\s+/.test(cont) ||
        /^\d+\.\s+/.test(cont) ||
        (cont.includes('|') && TABLE_SEPARATOR_PATTERN.test(lines[idx + 1]?.trim() ?? ''))
      ) {
        break;
      }
      paraLines.push(cont);
      idx += 1;
    }
    const text = paraLines.join(' ');
    if (!checkedFirstParagraph) {
      checkedFirstParagraph = true;
      if (normalizedSummary && normalizeText(text) === normalizedSummary) {
        continue;
      }
    }
    blocks.push({ kind: 'paragraph', text });
  }

  return blocks;
}
