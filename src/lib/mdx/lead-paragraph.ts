export function splitLeadParagraph(markdown: string): { lead: string | null; rest: string } {
  const trimmed = markdown.trimStart();
  const match = /^([^\r\n][\s\S]*?)(?:\r?\n\r?\n)([\s\S]*)$/.exec(trimmed);
  if (!match) {
    return { lead: null, rest: markdown };
  }
  const candidate = match[1]?.trim() ?? '';
  if (!candidate || /^(#|```|<|- |\* |\d+\.|>)/.test(candidate)) {
    return { lead: null, rest: markdown };
  }
  return { lead: candidate, rest: match[2] ?? '' };
}
