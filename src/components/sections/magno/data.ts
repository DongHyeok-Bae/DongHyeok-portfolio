// Reads the `magno` collection once and shapes it for the MAGNO chapter and the /magno page.
// Nothing here is rendered directly: `source` and `needsConfirm` stay in the content files.
import { getCollection, type CollectionEntry } from 'astro:content';
import { chapters } from '@/data/site';

type MagnoData = CollectionEntry<'magno'>['data'];
export type Profile = Extract<MagnoData, { kind: 'profile' }>;
export type Milestone = Extract<MagnoData, { kind: 'milestone' }> & { id: string };
export type Pillar = Extract<MagnoData, { kind: 'pillar' }> & { id: string };
export type Fact = Extract<MagnoData, { kind: 'fact' }>;
export type Project = CollectionEntry<'projects'>;

/** Chapter level of MAGNO on the home page (EL +05). */
export const magnoLevel = chapters.find((c) => c.id === 'magno')?.level ?? 5;

// ── schedule lanes ─────────────────────────────────────────────────────────
// The collection has no lane field, so a milestone's lane is read from its file name.
// Anything unknown lands in the engine lane.
export type TrackId = 'engine' | 'ax' | 'p2200' | 'stage';
export const tracks: { id: TrackId; label: string; runs: boolean }[] = [
  { id: 'engine', label: 'Magno 엔진', runs: true },
  { id: 'ax', label: 'AX 자율안전점검', runs: true },
  { id: 'p2200', label: '2200', runs: true },
  // talks and awards are single days, not a running service: no bar
  { id: 'stage', label: '발표와 수상', runs: false },
];

function trackOf(id: string): TrackId | 'all' {
  if (/-now$/.test(id)) return 'all';
  if (/-ax-/.test(id)) return 'ax';
  if (/-2200-/.test(id)) return 'p2200';
  if (/seminar|kict|miseok|khu|skku|festival|award|talk/.test(id)) return 'stage';
  return 'engine';
}

const daysIn = (y: number, m: number) => new Date(y, m, 0).getDate();
const split = (sort: number) => ({ y: Math.floor(sort / 10000), m: Math.floor(sort / 100) % 100, d: sort % 100 || 1 });

export interface Pin {
  id: string;
  /** id of the milestone card this pin points at */
  anchor: string;
  /** 0–100 along the time axis */
  x: number;
  date: string;
  title: string;
  state: 'built' | 'ongoing';
  /** which side the tooltip opens to, so it never leaves the chart */
  edge: 'start' | 'mid' | 'end';
}

export interface Lane {
  id: TrackId;
  label: string;
  pins: Pin[];
  /** start and end of the running bar, 0–100. null = no bar. */
  bar: [number, number] | null;
  /** the bar reaches today and the service is still running */
  live: boolean;
}

export interface Schedule {
  months: { label: string; year: number }[];
  lanes: Lane[];
  /** where "now" sits on the axis, and the milestone it stands for */
  now: { x: number; anchor: string; date: string; title: string } | null;
  /** "2026.01" */
  since: string;
}

export const anchorOf = (id: string) => `ms-${id.replace(/^milestone-/, '')}`;
export const trackLabel = (id: string) => {
  const t = trackOf(id);
  return t === 'all' ? null : (tracks.find((k) => k.id === t)?.label ?? null);
};

export function buildSchedule(milestones: Milestone[]): Schedule {
  const first = split(milestones[0].sort);
  const last = split(milestones[milestones.length - 1].sort);
  const count = (last.y - first.y) * 12 + (last.m - first.m) + 1;
  const months = Array.from({ length: count }, (_, i) => {
    const m = ((first.m - 1 + i) % 12) + 1;
    return { label: String(m).padStart(2, '0'), year: first.y + Math.floor((first.m - 1 + i) / 12) };
  });
  const xOf = (sort: number) => {
    const { y, m, d } = split(sort);
    const t = (y - first.y) * 12 + (m - first.m) + (d - 1) / daysIn(y, m);
    return Math.round((t / count) * 1000) / 10;
  };

  const nowEntry = [...milestones].reverse().find((m) => m.state === 'ongoing' && trackOf(m.id) === 'all');
  const now = nowEntry
    ? { x: xOf(nowEntry.sort), anchor: anchorOf(nowEntry.id), date: nowEntry.date, title: nowEntry.title }
    : null;

  const lanes = tracks.map<Lane>((track) => {
    const pins = milestones
      .filter((m) => trackOf(m.id) === track.id)
      .map<Pin>((m) => {
        const x = xOf(m.sort);
        return {
          id: m.id,
          anchor: anchorOf(m.id),
          x,
          date: m.date,
          title: m.title,
          state: m.state,
          edge: x < 22 ? 'start' : x > 70 ? 'end' : 'mid',
        };
      });
    const live = track.runs && !!now && pins.length > 0;
    const bar: Lane['bar'] =
      track.runs && pins.length > 0 ? [pins[0].x, live ? now!.x : pins[pins.length - 1].x] : null;
    return { id: track.id, label: track.label, pins, bar, live };
  });

  return {
    months,
    lanes,
    now,
    since: `${first.y}.${String(first.m).padStart(2, '0')}`,
  };
}

// ── load ───────────────────────────────────────────────────────────────────
export async function loadMagno() {
  const [entries, projects] = await Promise.all([getCollection('magno'), getCollection('projects')]);
  const profileEntry = entries.find((e) => e.data.kind === 'profile');
  if (!profileEntry) throw new Error('src/content/magno/profile.md is missing');
  const profile = profileEntry.data as Profile;

  const milestones = entries
    .filter((e) => e.data.kind === 'milestone')
    .map((e) => ({ ...(e.data as Extract<MagnoData, { kind: 'milestone' }>), id: e.id }))
    .sort((a, b) => a.sort - b.sort);
  const pillars = entries
    .filter((e) => e.data.kind === 'pillar')
    .map((e) => ({ ...(e.data as Extract<MagnoData, { kind: 'pillar' }>), id: e.id }))
    .sort((a, b) => a.order - b.order);
  const facts = entries
    .filter((e) => e.data.kind === 'fact')
    .map((e) => e.data as Fact)
    .sort((a, b) => a.order - b.order);

  const projectOf = (id: string) => projects.find((p) => p.id === id);

  return { profile, milestones, pillars, facts, projects, projectOf, schedule: buildSchedule(milestones) };
}

/** "label — detail" → [label, detail]. Fact labels carry their scope after a dash. */
export function splitLabel(label: string): [string, string | null] {
  const i = label.indexOf(' — ');
  return i < 0 ? [label, null] : [label.slice(0, i), label.slice(i + 3)];
}

/**
 * How a project's client is introduced. The schema only holds a name (and a logo when the client
 * agreed to be shown with one): a client with a logo commissioned the work (발주처),
 * the others are partners the service is built with (고객사).
 */
export const clientWord = (project: Project) => (project.data.client?.logo ? '발주처' : '고객사');

/** Pick gallery photos by file name, in the given order; missing names are skipped. */
export function pick(project: Project, names: string[]) {
  const gallery = project.data.gallery;
  return names
    .map((name) => gallery.find((g) => g.src.src.includes(name)))
    .filter((g): g is (typeof gallery)[number] => !!g);
}
