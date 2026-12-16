// How fact values and gallery captions are set on the work page (and the MAGNO chapter on home).
// Owned by the work-page agent.
//
// Facts (rollout, 2026-12-17): labels are plain one-liners with no brackets ('두 층을 3D로 바꾸는 실측
// 시간'), and a unit, when the number needs one, is written on the value itself ('17–40 min',
// '0.85 t', '40.7%', '3 years'). A fact value is one string for both languages, so units are written
// in a form both pages can read; splitValue() takes the unit off the number so it can be set small,
// and says time units the Korean way on Korean pages:
//   splitValue('17–40 min', 'ko')  → { value: '17–40', unit: '분' }
//   splitValue('17–40 min', 'en')  → { value: '17–40', unit: 'min' }
//   splitValue('0.85 t', 'ko')     → { value: '0.85', unit: 't' }
//   splitValue('40.7%', 'en')      → { value: '40.7', unit: '%', tight: true }
//   splitValue('42 · 24', 'ko')    → { value: '42 · 24' }
// Korean units written on a value ('2,000명') also work; on English pages they become the English
// unit, or nothing where the label already names the thing ('명', '층').
//
// Captions: a caption may end in one bracketed aside ('첫 3D 뷰어(2025.11)', '… 적층 결과(verA1)'),
// which is set as a quiet note under the caption. A caption with more than one bracket keeps its
// words whole ('스캔한 종이 도면(오른쪽)과 3D 결과(왼쪽)').
import type { Lang } from '../../../i18n';

interface UnitWords {
  ko: string;
  en: string;
  /** set right after the number with no space (%) */
  tight?: boolean;
}

const UNITS: Record<string, UnitWords> = {
  min: { ko: '분', en: 'min' },
  s: { ko: '초', en: 's' },
  h: { ko: '시간', en: 'h' },
  years: { ko: '년', en: 'years' },
  year: { ko: '년', en: 'year' },
  t: { ko: 't', en: 't' },
  g: { ko: 'g', en: 'g' },
  kg: { ko: 'kg', en: 'kg' },
  MPa: { ko: 'MPa', en: 'MPa' },
  kWh: { ko: 'kWh', en: 'kWh' },
  '%': { ko: '%', en: '%', tight: true },
  // Korean units, if a value carries one
  분: { ko: '분', en: 'min' },
  초: { ko: '초', en: 's' },
  시간: { ko: '시간', en: 'h' },
  년: { ko: '년', en: 'years' },
  명: { ko: '명', en: '' },
  층: { ko: '층', en: '' },
  건: { ko: '건', en: '' },
  곳: { ko: '곳', en: '' },
  개: { ko: '개', en: '' },
  장: { ko: '장', en: '' },
};

const UNIT_RE = new RegExp(`^(.*\\d)\\s?(${Object.keys(UNITS).map((u) => u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})$`, 'u');

export interface SplitValue {
  /** the number as it is set large */
  value: string;
  /** the unit, set small on the number (already in the page's language) */
  unit?: string;
  /** no space before the unit (%) */
  tight?: boolean;
}

export function splitValue(raw: string, lang: Lang): SplitValue {
  const m = raw.trim().match(UNIT_RE);
  if (!m) return { value: raw.trim() };
  const words = UNITS[m[2]];
  const unit = words[lang];
  return { value: m[1].trim(), unit: unit || undefined, tight: words.tight };
}

export interface SplitCaption {
  text: string;
  note?: string;
}

/** A caption and its trailing bracketed aside, when it has exactly one bracket and it ends the caption. */
export function splitCaption(caption: string): SplitCaption {
  const text = caption.trim();
  const brackets = text.match(/[(（]/g)?.length ?? 0;
  const m = text.match(/^(.*?)\s*[(（]([^()（）]+)[)）]$/);
  if (!m || brackets !== 1 || !m[1].trim()) return { text };
  return { text: m[1].trim(), note: m[2].trim() };
}

/**
 * @deprecated Labels no longer carry brackets; put the unit on the value and use splitValue().
 * Kept so the home MAGNO chapter (sections/home/Magno.astro) still builds until it moves over.
 */
export function splitLabel(label: string): { text: string; unit?: string; note?: string } {
  return { text: label.trim() };
}
