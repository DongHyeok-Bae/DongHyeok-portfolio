// Content helpers over the 2026-12 collections (activities, works, company, stack).
// Owned by the assembly lead. Section agents: import from here instead of calling getCollection
// with your own sort; ask the lead (report) if a helper is missing.
//
// No visible strings here. Words come from content data (pick / pickOpt with `lang`) or from
// t(lang, key) in the components. `source` and `needsConfirm` are never returned by the text
// helpers (factsOf, linksOf, photoProps …); when you read entry.data yourself, never render them.
//
//   allActivities()                       every activity, newest first
//   activitiesFor('proof', { weights })   one home chapter, in chapter order (order ↑)
//   activitiesByNature(list?)             groups per nature (10 natures, archive order), newest first
//   archiveGroups(list?)                  the 7 /archive groups (company+product, client, research,
//                                         build, award+talk, program+service, stopped)
//   activitiesOfWork(id)                  milestones, awards and talks that link to a work, oldest first
//   laneActivities()                      the /magno 2026 schedule lanes (engine, ax, p2200, stage)
//   works() / work(id) / workPaths()      detail pages (order ↑), getStaticPaths helper with `next`
//   sceneOfWork(entry)                    world station to hold behind /work/<id>
//   company()                             { profile, pillars, facts }
//   stackGroups() / stackName(item, lang) dev / domain / tool → areas → items
//   natureIcon(nature) / activityIcon(e)  icon names from src/icons/icons.ts (nature-*)
//   periodOf(e, lang) / yearOf(e)         'YYYY.MM – YYYY.MM' / 'Nov 2026 – present'
//   photoProps(p, lang) / deviceProps(p, lang) / captionOf / creditOf / firstPhoto / devicePhotos
//   filmIdsOf(e) / filmOf(id)             only films that have been rendered (src/data/films/*.json)
//   factsOf(e, lang) / countOf(value) / linksOf(e, lang)
//   homeChapter(id) / chapterNo(id) / chapterTitleId(id)

import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { formatPeriod, localePath, pick, pickOpt, type L10n, type Lang } from '../i18n';
import { isIconName, natureIcon, natures, type IconName, type Nature } from '../icons/icons';
import { films, type Film, type FilmId } from '../data/films';
import { homeChapters, type HomeChapterId } from '../data/profile';
import type { StationId } from '../world/config';

export { natureIcon, natures, type Nature };

// ── types ────────────────────────────────────────────────────────────────

export type Activity = CollectionEntry<'activities'>;
export type Work = CollectionEntry<'works'>;
export type StackItem = CollectionEntry<'stack'>;
type CompanyData = CollectionEntry<'company'>['data'];
export type CompanyProfile = Extract<CompanyData, { kind: 'profile' }>;
export type CompanyPillar = Extract<CompanyData, { kind: 'pillar' }>;
export type CompanyFact = Extract<CompanyData, { kind: 'fact' }>;

/** Home chapters an activity can sit in (every home chapter except top and contact). */
export type ActivityChapter = NonNullable<Activity['data']['chapter']>;
export type Weight = Activity['data']['weight'];
export type Status = Activity['data']['status'];
export type Lane = NonNullable<Activity['data']['lane']>;

/** One photo: activities.photos, works.gallery and company pillar photos share this shape. */
export type ContentPhoto = Activity['data']['photos'][number];
export type DeviceKind = NonNullable<ContentPhoto['device']>;
export type ContentClip = Work['data']['clips'][number];
export type ContentFact = Activity['data']['facts'][number];
export type ContentLink = Activity['data']['links'][number];

/** Anything with a start (and maybe an end) date: activities and works. */
type Dated = { data: { start: string; end?: string } };

// ── ordering ─────────────────────────────────────────────────────────────

const WEIGHT_RANK: Record<Weight, number> = { flagship: 0, major: 1, minor: 2, line: 3 };

/** Newest first (sort ↓), ties by id so the order never depends on the file system. */
export const newestFirst = (a: Activity, b: Activity) => b.data.sort - a.data.sort || a.id.localeCompare(b.id);
/** Oldest first (sort ↑). */
export const oldestFirst = (a: Activity, b: Activity) => a.data.sort - b.data.sort || a.id.localeCompare(b.id);
/** Chapter order: order ↑, then newest first. */
export const chapterOrder = (a: Activity, b: Activity) => a.data.order - b.data.order || newestFirst(a, b);
/** Strongest first: flagship → major → minor → line, then chapter order. */
export const byWeight = (a: Activity, b: Activity) => WEIGHT_RANK[a.data.weight] - WEIGHT_RANK[b.data.weight] || chapterOrder(a, b);

// ── activities ───────────────────────────────────────────────────────────

/** Every activity, newest first (by `sort`, yyyymmdd). */
export async function allActivities(): Promise<Activity[]> {
  return (await getCollection('activities')).sort(newestFirst);
}

/**
 * Activities of one home chapter, in chapter order (`order` ↑).
 *   activitiesFor('products')                                  everything placed in the chapter
 *   activitiesFor('proof', { weights: ['flagship', 'major'] })  only the big ones
 *   activitiesFor('products', { weights: ['line'] })           the one-line stopped attempts
 */
export async function activitiesFor(
  chapter: ActivityChapter,
  opts: { weights?: readonly Weight[] } = {},
): Promise<Activity[]> {
  const { weights } = opts;
  const list = await getCollection(
    'activities',
    (e) => e.data.chapter === chapter && (!weights || weights.includes(e.data.weight)),
  );
  return list.sort(chapterOrder);
}

export interface NatureGroup {
  nature: Nature;
  icon: IconName;
  items: Activity[];
}

/** One group per nature, in archive order (src/icons/icons.ts `natures`), newest first; empty groups dropped. */
export async function activitiesByNature(list?: Activity[]): Promise<NatureGroup[]> {
  const items = list ?? (await allActivities());
  return natures
    .map((nature) => ({ nature, icon: natureIcon(nature), items: items.filter((e) => e.data.nature === nature).sort(newestFirst) }))
    .filter((g) => g.items.length > 0);
}

/**
 * The seven /archive groups (plan §1). Labels: t(lang, `archive.group.${id}`).
 * The icon is the nature icon of the first nature in the group.
 */
export const ARCHIVE_GROUPS = [
  { id: 'company', natures: ['company', 'product'] },
  { id: 'client', natures: ['client'] },
  { id: 'research', natures: ['research'] },
  { id: 'build', natures: ['build'] },
  { id: 'proof', natures: ['award', 'talk'] },
  { id: 'program', natures: ['program', 'service'] },
  { id: 'stopped', natures: ['stopped'] },
] as const satisfies readonly { id: string; natures: readonly Nature[] }[];

export type ArchiveGroupId = (typeof ARCHIVE_GROUPS)[number]['id'];

export interface ArchiveGroup {
  id: ArchiveGroupId;
  natures: readonly Nature[];
  icon: IconName;
  items: Activity[];
}

/** /archive groups, each newest first; empty groups dropped. Pass a filtered list to group a subset. */
export async function archiveGroups(list?: Activity[]): Promise<ArchiveGroup[]> {
  const items = list ?? (await allActivities());
  return ARCHIVE_GROUPS.map((g) => ({
    id: g.id,
    natures: g.natures,
    icon: natureIcon(g.natures[0]),
    items: items.filter((e) => (g.natures as readonly Nature[]).includes(e.data.nature)).sort(newestFirst),
  })).filter((g) => g.items.length > 0);
}

/** Activities whose `work` is this work id (milestones, awards, talks), oldest first. */
export async function activitiesOfWork(id: string): Promise<Activity[]> {
  return (await getCollection('activities', (e) => e.data.work === id)).sort(oldestFirst);
}

/** The /magno schedule: activities with a `lane`, per lane, oldest first. */
export async function laneActivities(): Promise<Record<Lane, Activity[]>> {
  const list = (await getCollection('activities', (e) => e.data.lane !== undefined)).sort(oldestFirst);
  const out: Record<Lane, Activity[]> = { engine: [], ax: [], p2200: [], stage: [] };
  for (const e of list) out[e.data.lane as Lane].push(e);
  return out;
}

/** Stopped attempts and stopped products (dashed, name and year only). */
export const isStopped = (e: Activity | Work) => e.data.status === 'stopped' || e.data.nature === 'stopped';

// ── works (detail pages) ─────────────────────────────────────────────────

/** Every work, in `order` ↑. */
export async function works(): Promise<Work[]> {
  return (await getCollection('works')).sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

/** One work by id. */
export async function work(id: string): Promise<Work | undefined> {
  return getEntry('works', id);
}

export interface WorkPageProps {
  entry: Work;
  /** The following work in `order` (wraps to the first). */
  next: Work;
}

/** getStaticPaths for /work/[id] and /en/work/[id]. */
export async function workPaths(): Promise<{ params: { id: string }; props: WorkPageProps }[]> {
  const list = await works();
  return list.map((entry, i) => ({ params: { id: entry.id }, props: { entry, next: list[(i + 1) % list.length] } }));
}

/** Link to a work's detail page in `lang`. */
export const workHref = (lang: Lang, id: string) => localePath(lang, `/work/${id}`);

/** Where a nature sits on the home page, when no activity places the work. */
const NATURE_CHAPTER: Record<Nature, ActivityChapter> = {
  company: 'magno',
  product: 'products',
  client: 'clients',
  research: 'research',
  build: 'build',
  award: 'proof',
  talk: 'proof',
  program: 'proof',
  service: 'proof',
  stopped: 'products',
};

/** The home chapter a work belongs to: the chapter of its strongest linked activity, else by nature. */
export async function chapterOfWork(entry: Work): Promise<ActivityChapter> {
  const linked = (await getCollection('activities', (e) => e.data.work === entry.id && e.data.chapter !== undefined)).sort(byWeight);
  return linked[0]?.data.chapter ?? NATURE_CHAPTER[entry.data.nature];
}

/** World station to hold behind /work/<id> (<World slot="world" scene={…} />). */
export async function sceneOfWork(entry: Work): Promise<StationId> {
  return chapterOfWork(entry);
}

// ── company (/magno) ─────────────────────────────────────────────────────

export interface Company {
  profile: CompanyProfile;
  /** order ↑ */
  pillars: CompanyPillar[];
  /** order ↑. `value` reads the same in both languages; the unit sits in `label`. */
  facts: CompanyFact[];
}

export async function company(): Promise<Company> {
  const all = (await getCollection('company')).map((e) => e.data);
  const profile = all.find((d): d is CompanyProfile => d.kind === 'profile');
  if (!profile) throw new Error('src/content/company: the profile entry is missing');
  const pillars = all.filter((d): d is CompanyPillar => d.kind === 'pillar').sort((a, b) => a.order - b.order);
  const facts = all.filter((d): d is CompanyFact => d.kind === 'fact').sort((a, b) => a.order - b.order);
  return { profile, pillars, facts };
}

// ── stack ────────────────────────────────────────────────────────────────

export const STACK_GROUPS = ['dev', 'domain', 'tool'] as const;
export type StackGroupId = (typeof STACK_GROUPS)[number];

export interface StackArea {
  area: L10n;
  /** order ↑ */
  items: StackItem[];
}
export interface StackGroup {
  group: StackGroupId;
  /** in the order of their first item */
  areas: StackArea[];
}

/** dev → domain → tool, each split into areas. No counts or levels (CLAUDE.md). */
export async function stackGroups(): Promise<StackGroup[]> {
  const all = (await getCollection('stack')).sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
  return STACK_GROUPS.map((group) => {
    const areas: StackArea[] = [];
    for (const item of all.filter((e) => e.data.group === group)) {
      let area = areas.find((a) => a.area.ko === item.data.area.ko);
      if (!area) areas.push((area = { area: item.data.area, items: [] }));
      area.items.push(item);
    }
    return { group, areas };
  }).filter((g) => g.areas.length > 0);
}

/** Display name: Korean domain names (nameKo) on Korean pages, the official spelling otherwise. */
export const stackName = (item: StackItem, lang: Lang) => (lang === 'ko' && item.data.nameKo) || item.data.name;

/** The stack entry for a name in a work's `stack` / `tools` list (matches name or aliases, any case). */
export async function stackItemFor(name: string): Promise<StackItem | undefined> {
  const key = name.toLowerCase();
  return (await getCollection('stack')).find(
    (e) => e.data.name.toLowerCase() === key || e.data.aliases.some((a) => a.toLowerCase() === key),
  );
}

// ── icons, dates ─────────────────────────────────────────────────────────

/** The entry's own icon when it is a real icon name, else its nature icon. */
export const activityIcon = (entry: Activity): IconName =>
  isIconName(entry.data.icon) ? entry.data.icon : natureIcon(entry.data.nature);

/** 'YYYY.MM – YYYY.MM' (ko) / 'Jan 2026 – present' (en); a single date when there is no end. */
export const periodOf = (entry: Dated, lang: Lang) => formatPeriod(entry.data.start, entry.data.end, lang);

/** Start year as a number. */
export const yearOf = (entry: Dated) => Number(entry.data.start.slice(0, 4));

/** Distinct start years, newest first (archive year filter). */
export const yearsOf = (list: readonly Dated[]) => [...new Set(list.map(yearOf))].sort((a, b) => b - a);

// ── photos ───────────────────────────────────────────────────────────────

/** Props for <Photo>: <Photo {...photoProps(p, lang)} sizes="…" ratio="…" />. Includes `lang` (zoom label). */
export function photoProps(p: ContentPhoto, lang: Lang): { src: ImageMetadata; alt: string; caption?: string; lang: Lang } {
  return { src: p.src, alt: pick(p.alt, lang), caption: pickOpt(p.caption, lang), lang };
}

/**
 * Props for <DeviceFrame> from a photo that has `device`:
 *   <DeviceFrame {...deviceProps(p, lang)} sizes="…" />   (kind, src, alt, label = the caption)
 */
export function deviceProps(p: ContentPhoto, lang: Lang): { kind: DeviceKind; src: ImageMetadata; alt: string; label?: string } {
  return { kind: p.device ?? 'browser', src: p.src, alt: pick(p.alt, lang), label: pickOpt(p.caption, lang) };
}

/** Caption in `lang`. */
export const captionOf = (p: ContentPhoto, lang: Lang) => pickOpt(p.caption, lang);

/** Credit in `lang` ('3인 팀 작업' / 'Team of 3'), shown small next to the caption. */
export const creditOf = (p: ContentPhoto, lang: Lang) => pickOpt(p.credit, lang);

/** Screen captures meant for a device frame (optionally of one kind). */
export const devicePhotos = (photos: readonly ContentPhoto[], kind?: DeviceKind) =>
  photos.filter((p) => p.device !== undefined && (!kind || p.device === kind));

/** Photos that are not device captures. */
export const plainPhotos = (photos: readonly ContentPhoto[]) => photos.filter((p) => p.device === undefined);

/** First photo of an activity; `device: false` skips device captures, `device: true` wants one. */
export function firstPhoto(entry: Activity, opts: { device?: boolean } = {}): ContentPhoto | undefined {
  const { device } = opts;
  return entry.data.photos.find((p) => device === undefined || (p.device !== undefined) === device);
}

// ── films ────────────────────────────────────────────────────────────────

/** Film ids of an entry that have been rendered (a src/data/films/<id>.json exists), in order. Use with <Film id lang />. */
export const filmIdsOf = (entry: { data: { films: readonly FilmId[] } }): FilmId[] =>
  entry.data.films.filter((id) => films[id] !== undefined);

/** Film data (label, alt, seconds, poster …) or undefined when not rendered yet. */
export const filmOf = (id: FilmId): Film | undefined => films[id];

// ── facts, links ─────────────────────────────────────────────────────────

/** Facts in `lang`, without their evidence path. */
export const factsOf = (entry: { data: { facts: readonly ContentFact[] } }, lang: Lang) =>
  entry.data.facts.map((f) => ({ value: f.value, label: pick(f.label, lang) }));

/**
 * A fact value as one plain number for <StatCounter value>: '1,822' → 1822, '6' → 6, '0.92' → 0.92.
 * Dates ('2026.06', '2026.06.30'), ranges ('17–40'), arrows ('76 → 79') and words → null (show the text).
 */
export function countOf(value: string): number | null {
  const v = value.trim();
  if (/^\d{4}\.\d{2}(\.\d{2})?$/.test(v)) return null;
  if (!/^(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/.test(v)) return null;
  return Number(v.replace(/,/g, ''));
}

/** Links in `lang`: { label, href }. External: open in a new tab (Button does this for http links). */
export const linksOf = (entry: { data: { links: readonly ContentLink[] } }, lang: Lang) =>
  entry.data.links.map((l) => ({ label: pick(l.label, lang), href: l.href }));

// ── home chapters ────────────────────────────────────────────────────────

export type HomeChapter = (typeof homeChapters)[number];

export const homeChapter = (id: HomeChapterId): HomeChapter => homeChapters.find((c) => c.id === id)!;

/** Two-digit chapter number ('00' … '07'). */
export const chapterNo = (id: HomeChapterId) => homeChapter(id).no;

/** Id of a chapter's SceneTitle heading, for <section aria-labelledby>. */
export const chapterTitleId = (id: HomeChapterId) => `${id}-title`;
