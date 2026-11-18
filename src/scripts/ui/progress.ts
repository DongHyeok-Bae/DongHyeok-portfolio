// Connects the stair indicator to the page: the chapter in the middle of the screen is the current step.
// Needs <nav data-stair-progress> (src/art/StairProgress.astro) and sections marked data-chapter="<id>".
// An indicator with data-manual is left alone (the concept sheet drives those by hand).
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function setProgress(nav: Element, level: number) {
  nav.setAttribute('data-level', String(level));
  nav.querySelectorAll<HTMLElement>('a[data-step]').forEach((link) => {
    const n = Number(link.dataset.step);
    link.dataset.state = n < level ? 'done' : n === level ? 'current' : 'todo';
    if (n === level) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}

export function initProgress() {
  const navs = Array.from(document.querySelectorAll('[data-stair-progress]:not([data-manual])'));
  const chapters = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]'));
  if (!navs.length || !chapters.length) return;

  const levelOf = (id: string) => {
    const link = navs[0].querySelector<HTMLElement>(`a[data-step][href$="#${id}"]`);
    return link ? Number(link.dataset.step) : null;
  };
  for (const chapter of chapters) {
    const level = levelOf(chapter.dataset.chapter ?? '');
    if (level === null) continue;
    ScrollTrigger.create({
      trigger: chapter,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => self.isActive && navs.forEach((nav) => setProgress(nav, level)),
    });
  }
}
