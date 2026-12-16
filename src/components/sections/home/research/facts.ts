// Small readers for the fact labels of the research and build chapters (home 04, 05).
// Owned by the research/build section agent. Local on purpose: the shared label helper
// (../../work/label.ts) belongs to the work page and changes with it.
//
// A content label may end in one bracketed aside: '요소 완전성 육안 감사(LLM / 자체 ver1)'.
// aside() splits it into the plain text and the aside, so the aside can be set apart (a note, or the
// names under a pair of numbers) instead of reading like a spreadsheet footnote.

export interface Aside {
  text: string;
  aside?: string;
}

/** 'Text (aside)' → { text: 'Text', aside: 'aside' }. Only a trailing bracket is taken apart. */
export function aside(label: string): Aside {
  const m = label.match(/^(.*?)\s*[(（]([^()（）]+)[)）]\s*$/);
  if (!m || !m[1].trim()) return { text: label.trim() };
  return { text: m[1].trim(), aside: m[2].trim() };
}

/** '0.85 t' → { value: '0.85', unit: 't' }, '40.7%' → { value: '40.7', unit: '%' }, '167' → { value: '167' }. */
export function numberAndUnit(raw: string): { value: string; unit?: string } {
  const m = raw.trim().match(/^([\d][\d.,–-]*)\s*([^\d\s].*)?$/);
  return m ? { value: m[1], unit: m[2]?.trim() || undefined } : { value: raw.trim() };
}

/** Split a value or label on a separator ('·' or '/'), trimmed. */
export const parts = (s: string, sep: '·' | '/') => s.split(sep === '·' ? /\s*·\s*/ : /\s*\/\s*/).map((p) => p.trim());
