// Languages. Owned by the main (orchestrating) session.
//
// Korean lives at /, English at /en/ (astro.config.mjs i18n, prefixDefaultLocale: false).
// Every visible string in content is a { ko, en } pair (see l10n in src/content.config.ts);
// UI strings live in ./ui.ts. Components receive `lang` as a prop from the page.

import { ui, type UiKey } from './ui';

export const LANGS = ['ko', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'ko';

/** A pair of strings (or values), one per language. */
export type L10n<T = string> = { ko: T; en: T };

/** Pick the value for `lang` from a pair. Plain values pass through. */
export function pick<T>(value: L10n<T> | T, lang: Lang): T {
  if (value && typeof value === 'object' && 'ko' in (value as object) && 'en' in (value as object)) {
    return (value as L10n<T>)[lang];
  }
  return value as T;
}

/** Same as pick, for optional fields. */
export function pickOpt<T>(value: L10n<T> | T | undefined, lang: Lang): T | undefined {
  return value === undefined ? undefined : pick(value, lang);
}

/** UI string for `key`. `vars` fills {name} placeholders. */
export function t(lang: Lang, key: UiKey, vars?: Record<string, string | number>): string {
  let s: string = ui[key][lang];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

/** The language a URL belongs to. */
export function langFromPath(pathname: string): Lang {
  return /^\/en(\/|$)/.test(pathname) ? 'en' : 'ko';
}

/** Path without the language prefix, always starting with '/'. */
export function stripLang(pathname: string): string {
  const p = pathname.replace(/^\/en(?=\/|$)/, '');
  return p === '' ? '/' : p;
}

/** Site path for `lang`: localePath('en', '/work/magno') → '/en/work/magno'. Hashes and queries are kept. */
export function localePath(lang: Lang, path = '/'): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  if (lang === 'ko') return p;
  return p === '/' ? '/en/' : `/en${p}`;
}

/** The same page in the other language. */
export function switchPath(pathname: string, to: Lang): string {
  return localePath(to, stripLang(pathname));
}

/** BCP 47 tag and Open Graph locale for `lang`. */
export const htmlLang: Record<Lang, string> = { ko: 'ko', en: 'en' };
export const ogLocale: Record<Lang, string> = { ko: 'ko_KR', en: 'en_US' };

/** Dates are stored as 'YYYY', 'YYYY.MM' or 'YYYY.MM.DD'. English shows 'Nov 2026'. */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function formatDate(date: string, lang: Lang): string {
  if (date === 'now') return t(lang, 'date.now');
  const [y, m, d] = date.split('.');
  if (lang === 'ko') return date;
  if (!m) return y;
  const month = MONTHS[Number(m) - 1] ?? m;
  return d ? `${month} ${Number(d)}, ${y}` : `${month} ${y}`;
}

/** 'YYYY.MM – YYYY.MM' / 'YYYY.MM – now' / single date. */
export function formatPeriod(start: string, end: string | undefined, lang: Lang): string {
  if (!end || end === start) return formatDate(start, lang);
  return `${formatDate(start, lang)} – ${formatDate(end, lang)}`;
}

export { ui, type UiKey };
