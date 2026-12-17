// The archive's data, at build time: every activity as one row, the rows grouped by start year
// (newest year first, newest row first inside it), and the counts the year axis draws.
// Owned by the archive agent. Words come from the content (pick) and from t(lang, key); `source`,
// `needsConfirm` and `evidence` are never read here.
//
//   const data = await archiveData(lang);
//   data.years      [{ year: 2026, rows: [...] }, …]   only years that have rows, newest first
//   data.axis       [{ year: 2021, total, byGroup }, …] every year of the span, oldest first (gaps too)
//   data.groups     [{ id, label, count }]               the seven groups in archive order
//   data.total      48
import { getImage } from 'astro:assets';
import { getCollection } from 'astro:content';
import { formatPeriod, localePath, pick, pickOpt, t, type Lang, type UiKey } from '../../../i18n';
import type { IconName } from '../../../icons/icons';
import {
  ARCHIVE_GROUPS,
  allActivities,
  natureIcon,
  workHref,
  yearOf,
  type Activity,
  type ArchiveGroupId,
  type ContentPhoto,
  type Nature,
} from '../../../lib/content';

export interface ArchivePeek {
  src: string;
  srcset: string;
  /** object-position for tall pictures (phone screens): their upper part */
  position?: string;
}

export interface ArchiveRow {
  id: string;
  group: ArchiveGroupId;
  nature: Nature;
  natureLabel: string;
  icon: IconName;
  year: number;
  /** flagship and major rows set their title a step larger */
  strong: boolean;
  /** stopped attempts and the unreached-contests count: name and year only, quiet */
  quiet: boolean;
  title: string;
  /** award grade, set in gold before the line */
  grade?: string;
  line?: string;
  period: string;
  /** 'live' / 'ongoing' in gold, 'stopped' quiet */
  status?: { word: string; tone: 'gold' | 'quiet' };
  href?: string;
  external: boolean;
  peek?: ArchivePeek;
  /** filter tags: the group id and the year ('client 2026') */
  tags: string;
}

export interface ArchiveYear {
  year: number;
  rows: ArchiveRow[];
}

export interface AxisYear {
  year: number;
  total: number;
  byGroup: Record<ArchiveGroupId, number>;
}

export interface ArchiveData {
  years: ArchiveYear[];
  axis: AxisYear[];
  groups: { id: ArchiveGroupId; label: string; count: number }[];
  total: number;
}

const groupOf = (nature: Nature): ArchiveGroupId =>
  ARCHIVE_GROUPS.find((g) => (g.natures as readonly Nature[]).includes(nature))!.id;

/** 'YYYY.MM.DD' → 'YYYY.MM': the list reads at month precision, so the period column lines up. */
const month = (date: string) => (date === 'now' ? date : date.split('.').slice(0, 2).join('.'));

function periodOfRow(e: Activity, lang: Lang) {
  const start = month(e.data.start);
  const end = e.data.end ? month(e.data.end) : undefined;
  return formatPeriod(start, end === start ? undefined : end, lang);
}

/** A trailing '(2022–2025)' repeats the period column: the title drops it. */
const withoutYears = (title: string) => title.replace(/\s*[(（]\s*\d{4}(\s*[–—-]\s*\d{4})?\s*[)）]\s*$/, '').trim();

/** English never says 'capstone' (owner, 2026-12-17: it reads as a student project); the competition
 *  is the 'Creative Comprehensive Design Competition'. A guard until the content titles say so. */
const plainEnglish = (title: string) => title.replace(/\bCapstone Design\b/g, 'Comprehensive Design').replace(/\bcapstone design\b/g, 'comprehensive design');

/** The picture for the hover preview: a photo, render or screen before a phone capture, a
 *  phone capture before a document (certificates, report covers). */
function peekPhoto(e: Activity): ContentPhoto | undefined {
  const rank = (p: ContentPhoto) => (p.kind === 'document' ? 2 : p.device === 'phone' ? 1 : 0);
  return [...e.data.photos].sort((a, b) => rank(a) - rank(b))[0];
}

const emptyGroups = () => Object.fromEntries(ARCHIVE_GROUPS.map((g) => [g.id, 0])) as Record<ArchiveGroupId, number>;

export async function archiveData(lang: Lang): Promise<ArchiveData> {
  const list = await allActivities();
  const workIds = new Set((await getCollection('works')).map((w) => w.id));

  const rows: ArchiveRow[] = await Promise.all(
    list.map(async (e): Promise<ArchiveRow> => {
      const d = e.data;
      const group = groupOf(d.nature);
      const year = yearOf(e);
      const quiet = d.weight === 'line';

      // where the row goes: the work page, the company page, or the activity's own first link
      let href: string | undefined;
      let external = false;
      if (d.work && workIds.has(d.work)) href = workHref(lang, d.work);
      else if (d.nature === 'company') href = localePath(lang, '/magno');
      else if (d.links[0]) {
        href = d.links[0].href;
        external = /^https?:/.test(href);
      }

      // live services always say so; 'ongoing' only when the period does not already end in 'now'
      let status: ArchiveRow['status'];
      if (d.status === 'live') status = { word: t(lang, 'status.live'), tone: 'gold' };
      else if (d.status === 'ongoing' && d.end !== 'now') status = { word: t(lang, 'status.ongoing'), tone: 'gold' };
      else if (d.status === 'stopped' && d.nature !== 'stopped' && !quiet) {
        // a stopped product that keeps its line (Digora): say it plainly
        status = { word: t(lang, 'status.stopped'), tone: 'quiet' };
      }

      // the hover preview: the activity's first photo (photos and screens before phone captures and
      // documents), small; the page fetches it only when its row is hovered
      const photo = quiet ? undefined : peekPhoto(e);
      let peek: ArchivePeek | undefined;
      if (photo) {
        const widths = [360, 720].filter((w) => w <= photo.src.width);
        if (!widths.length) widths.push(photo.src.width);
        const made = await Promise.all(widths.map((w) => getImage({ src: photo.src, width: w, format: 'webp', quality: 78 })));
        const tall = photo.src.height > photo.src.width * 1.3;
        peek = {
          src: made[0].src,
          srcset: made.map((m, i) => `${m.src} ${widths[i]}w`).join(', '),
          position: tall ? '50% 12%' : undefined,
        };
      }

      return {
        id: e.id,
        group,
        nature: d.nature,
        natureLabel: t(lang, `nature.${d.nature}` as UiKey),
        icon: natureIcon(d.nature),
        year,
        strong: d.weight === 'flagship' || d.weight === 'major',
        quiet,
        title: plainEnglish(withoutYears(pick(d.title, lang))),
        grade: d.nature === 'award' ? pickOpt(d.grade, lang) : undefined,
        line: pickOpt(d.line, lang),
        period: periodOfRow(e, lang),
        status,
        href,
        external,
        peek,
        tags: `${group} ${year}`,
      };
    }),
  );

  // rows by start year, newest year first; inside a year the activity order (newest first) stays
  const byYear = new Map<number, ArchiveRow[]>();
  for (const row of rows) {
    if (!byYear.has(row.year)) byYear.set(row.year, []);
    byYear.get(row.year)!.push(row);
  }
  const years = [...byYear.entries()].sort((a, b) => b[0] - a[0]).map(([year, r]) => ({ year, rows: r }));

  // the axis: every year from the first to the last, gaps included (a year with no new start)
  const first = Math.min(...rows.map((r) => r.year));
  const last = Math.max(...rows.map((r) => r.year));
  const axis: AxisYear[] = [];
  for (let y = first; y <= last; y++) {
    const byGroup = emptyGroups();
    for (const r of byYear.get(y) ?? []) byGroup[r.group] += 1;
    axis.push({ year: y, total: (byYear.get(y) ?? []).length, byGroup });
  }

  const groups = ARCHIVE_GROUPS.map((g) => ({
    id: g.id,
    label: t(lang, `archive.group.${g.id}` as UiKey),
    count: rows.filter((r) => r.group === g.id).length,
  })).filter((g) => g.count > 0);

  return { years, axis, groups, total: rows.length };
}
