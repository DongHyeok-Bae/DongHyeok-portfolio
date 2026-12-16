// Where the reader is: the current chapter and how far down the page.
//
// Chapters are the sections marked <section id="x" data-chapter="x"> (id equal to data-chapter).
// World-only markers (data-chapter="river" / "summit" on a div without that id) are not chapters.
// The chapter whose box crosses 55% of the screen height is current.
//
//   onChapter((c) => …)    c = { id, index, total } whenever the current chapter changes (and once at once)
//   onProgress((p) => …)   p = { page: 0..1, chapter: 0..total-1 (fractional) } on every scroll frame
//
// Both call the listener immediately with the present state. One scroll listener for the whole site.
// The retired stair indicator (src/art/StairProgress.astro, nav[data-stair-progress]) still gets its
// step states from here if a page shows one.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export interface ChapterState {
  id: string;
  index: number;
  total: number;
}
export interface ProgressState {
  page: number;
  chapter: number;
}

type ChapterFn = (c: ChapterState) => void;
type ProgressFn = (p: ProgressState) => void;

const chapterFns = new Set<ChapterFn>();
const progressFns = new Set<ProgressFn>();
let sections: HTMLElement[] = [];
let tops: number[] = [];
let current: ChapterState | null = null;
const progress: ProgressState = { page: 0, chapter: 0 };
let started = false;

export function chapterSections() {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-chapter][id]')).filter(
    (el) => el.id === el.dataset.chapter,
  );
}

function setChapter(index: number) {
  const el = sections[index];
  if (!el || current?.index === index) return;
  current = { id: el.id, index, total: sections.length };
  document.documentElement.dataset.uiChapter = el.id;
  chapterFns.forEach((fn) => fn(current!));
  stairCompat(el.id);
}

function measure() {
  tops = sections.map((el) => el.getBoundingClientRect().top + window.scrollY);
}

function update() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const y = window.scrollY;
  progress.page = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
  if (sections.length) {
    // fractional chapter position: the reading line (55% down) between one chapter top and the next
    const line = y + window.innerHeight * 0.55;
    let i = 0;
    while (i + 1 < tops.length && tops[i + 1] <= line) i++;
    const next = i + 1 < tops.length ? tops[i + 1] : Math.max(tops[i] + 1, max + window.innerHeight * 0.55);
    const frac = Math.min(1, Math.max(0, (line - tops[i]) / Math.max(1, next - tops[i])));
    progress.chapter = tops[0] > line ? 0 : i + frac;
  }
  progressFns.forEach((fn) => fn(progress));
}

let queued = false;
function onScroll() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    update();
  });
}

/** Start tracking (idempotent). Called by src/scripts/ui/index.ts and by the chrome. */
export function initProgress() {
  if (started) return;
  started = true;
  gsap.registerPlugin(ScrollTrigger);
  sections = chapterSections();
  sections.forEach((el, index) => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 55%',
      end: 'bottom 55%',
      // measured after the pinned galleries above it have taken their extra scroll length
      refreshPriority: -1,
      onToggle: (self) => self.isActive && setChapter(index),
    });
  });
  if (sections.length) {
    // before any trigger fires (top of the page): the first chapter
    const line = window.scrollY + window.innerHeight * 0.55;
    measure();
    let i = 0;
    while (i + 1 < tops.length && tops[i + 1] <= line) i++;
    setChapter(i);
  }
  ScrollTrigger.addEventListener('refresh', () => {
    measure();
    update();
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  measure();
  update();
}

export function onChapter(fn: ChapterFn) {
  chapterFns.add(fn);
  if (current) fn(current);
  return () => chapterFns.delete(fn);
}

export function onProgress(fn: ProgressFn) {
  progressFns.add(fn);
  fn(progress);
  return () => progressFns.delete(fn);
}

export function currentChapter() {
  return current;
}

/** Ids of the chapter sections on this page, in order (index i ↔ ProgressState.chapter ≈ i). */
export function sectionIds() {
  return sections.map((el) => el.id);
}

// ── retired stair indicator (src/art/StairProgress.astro) ───────────────────
/** Set the step states of one stair indicator by level. Kept for the /concept sheet. */
export function setProgress(nav: Element, level: number) {
  nav.setAttribute('data-level', String(level));
  nav.querySelectorAll<HTMLElement>('a[data-step]').forEach((link) => {
    const n = Number(link.dataset.step);
    link.dataset.state = n < level ? 'done' : n === level ? 'current' : 'todo';
    if (n === level) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}

function stairCompat(id: string) {
  document.querySelectorAll('[data-stair-progress]:not([data-manual])').forEach((nav) => {
    const link = nav.querySelector<HTMLElement>(`a[data-step][href$="#${CSS.escape(id)}"]`);
    if (link) setProgress(nav, Number(link.dataset.step));
  });
}
