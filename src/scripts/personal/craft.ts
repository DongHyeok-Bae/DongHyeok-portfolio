// 역량 탐색기 (src/components/sections/personal/Craft.astro).
// The chips are wired by the shared data-filter-chips script, which hides the works that did not use
// the chosen skill and sends `ui:filter`. This file shows the matching note and sets the first choice.

const section = document.querySelector<HTMLElement>('[data-craft]');

if (section) {
  const works = section.querySelector<HTMLElement>('#craft-works');
  const notes = Array.from(section.querySelectorAll<HTMLElement>('[data-skill]'));
  const chips = Array.from(section.querySelectorAll<HTMLElement>('[data-filter]'));

  const showNote = (id: string) => {
    for (const note of notes) note.toggleAttribute('data-active', note.dataset.skill === id);
  };

  // First choice, set here rather than by a synthetic click: the shared script may not be wired yet.
  const first = section.dataset.craftLead ?? chips[0]?.dataset.filter;
  if (first && works) {
    for (const chip of chips) chip.setAttribute('aria-pressed', String(chip.dataset.filter === first));
    for (const item of Array.from(works.children) as HTMLElement[]) {
      item.hidden = !(item.dataset.tags ?? '').split(/\s+/).includes(first);
    }
    showNote(first);
    section.setAttribute('data-armed', '');
  }

  works?.addEventListener('ui:filter', (event) => showNote((event as CustomEvent<{ value: string }>).detail.value));
}

export {};
