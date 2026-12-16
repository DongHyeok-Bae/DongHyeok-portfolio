// List filtering: chips, a segmented control (UI v2), or any group of buttons.
//
// Simple: one group filters the list's own children.
//
//   <div data-filter-chips="#work-grid">
//     <Chip pressed data-filter="all">전체</Chip>
//     <Chip data-filter="ai-vision">AI·비전</Chip>
//   </div>
//   <ul id="work-grid">
//     <li data-tags="ai-vision live-service">…</li>
//   </ul>
//
// Pressing a chip flips aria-pressed, lets the old set sink away and the new set rise in.
// The target also receives a `ui:filter` event for anything else that must follow:
//   detail { value, values, shown, total }   value = the pressed filter, values = every group's value
//
// Several groups on one list (the archive): each group is one dimension and the list shows the
// items that match every group (AND; 'all' matches everything). Opt-in attributes:
//
//   on the list
//     data-filter-items="[data-tags]"   which descendants are the items (default: the children)
//     data-filter-status="#id"          a polite live region that is told the result count; its
//                                       data-status-all / -many / -one / -none hold the words,
//                                       '{n}' is the count (all: every group on 'all')
//   inside the list
//     data-filter-section               hidden while none of its items are shown (year blocks …)
//     data-filter-empty                 shown only when nothing matches
//     data-filter-reset                 a button that sets every group back to 'all'
//   on a group
//     data-filter-param="kind"          keeps the choice in the address (?kind=research), so a
//                                       filtered view can be linked; read once on load
//     data-filter-toggle                pressing the pressed button again goes back to 'all'
//
// Without scripts nothing is hidden: every item shows and the buttons do nothing. Reduced motion
// (`still`): the same filtering, without the sink-and-rise.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { still as stillPage } from './env';

interface ListState {
  target: HTMLElement;
  /** each group wired to this list and the value it has pressed */
  groups: Map<HTMLElement, string>;
}

const wired = new WeakSet<Element>();
const lists = new WeakMap<HTMLElement, ListState>();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const tagsOf = (item: HTMLElement) => (item.dataset.tags ?? '').split(/\s+/).filter(Boolean);
const matchesAll = (item: HTMLElement, values: string[]) => {
  const tags = tagsOf(item);
  return values.every((v) => v === 'all' || tags.includes(v));
};

function itemsOf(target: HTMLElement): HTMLElement[] {
  const sel = target.dataset.filterItems;
  return sel ? Array.from(target.querySelectorAll<HTMLElement>(sel)) : (Array.from(target.children) as HTMLElement[]);
}

function stateOf(target: HTMLElement): ListState {
  let state = lists.get(target);
  if (!state) {
    state = { target, groups: new Map() };
    lists.set(target, state);
    // a reset button inside the list: every group back to 'all'
    target.addEventListener('click', (event) => {
      const reset = (event.target as Element).closest<HTMLElement>('[data-filter-reset]');
      if (!reset || !target.contains(reset)) return;
      for (const group of state!.groups.keys()) press(group, buttonFor(group, 'all'));
      apply(state!, 'all', true, stillPage || reduced.matches);
      focusFirstGroup(state!);
    });
  }
  return state;
}

const buttonsOf = (group: HTMLElement) => Array.from(group.querySelectorAll<HTMLElement>('[data-filter]'));
const buttonFor = (group: HTMLElement, value: string) => buttonsOf(group).find((b) => (b.dataset.filter ?? 'all') === value);

/** Mark `button` as the pressed one of its group (and remember its value). */
function press(group: HTMLElement, button: HTMLElement | undefined, writeUrl = true) {
  if (!button) return;
  buttonsOf(group).forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
  const value = button.dataset.filter ?? 'all';
  const target = document.querySelector<HTMLElement>(group.dataset.filterChips || '');
  if (target) stateOf(target).groups.set(group, value);
  const param = group.dataset.filterParam;
  if (param && writeUrl) {
    try {
      const url = new URL(location.href);
      if (value === 'all') url.searchParams.delete(param);
      else url.searchParams.set(param, value);
      history.replaceState(history.state, '', url);
    } catch {
      /* the address is only a convenience */
    }
  }
}

function focusFirstGroup(state: ListState) {
  const first = state.groups.keys().next().value as HTMLElement | undefined;
  const btn = first && buttonFor(first, 'all');
  btn?.focus({ preventScroll: true });
}

/** Show the matching items (and their sections, the empty note), tell the live region, send ui:filter. */
function apply(state: ListState, value: string, animate: boolean, still = false) {
  const { target } = state;
  const values = Array.from(state.groups.values());
  const items = itemsOf(target);
  const total = items.length;
  const next = new Set(items.filter((item) => matchesAll(item, values)));
  const shown = next.size;

  const commit = () => {
    items.forEach((item) => (item.hidden = !next.has(item)));
    target.querySelectorAll<HTMLElement>('[data-filter-section]').forEach((section) => {
      const any = itemsOf(target).some((item) => section.contains(item) && next.has(item));
      section.hidden = !any;
    });
    target.querySelectorAll<HTMLElement>('[data-filter-empty]').forEach((note) => (note.hidden = shown > 0));
  };

  const announce = () => {
    const status = document.querySelector<HTMLElement>(target.dataset.filterStatus || '');
    if (!status) return;
    const all = values.every((v) => v === 'all');
    const d = status.dataset;
    const words =
      shown === 0 ? d.statusNone : all ? d.statusAll ?? d.statusMany : shown === 1 ? d.statusOne ?? d.statusMany : d.statusMany;
    if (!words) return;
    // the same words twice are not read again: a silent space makes the change
    const text = words.replaceAll('{n}', String(shown));
    status.textContent = status.textContent === text ? `${text} ` : text;
  };

  const tell = () =>
    target.dispatchEvent(new CustomEvent('ui:filter', { bubbles: true, detail: { value, values, shown, total } }));

  const settle = () => {
    ScrollTrigger.refresh();
    (window as Window & { __lenis?: { resize(): void } }).__lenis?.resize();
  };

  if (!animate || still) {
    commit();
    if (animate) announce();
    tell();
    settle();
    return;
  }

  const arrive = () => {
    commit();
    announce();
    tell();
    const after = items.filter((item) => !item.hidden);
    if (after.length)
      gsap.fromTo(
        after,
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: 'power3.out',
          // a long list arrives within about half a second, whatever its length
          stagger: Math.min(0.05, 0.5 / after.length),
          clearProps: 'opacity,transform',
        },
      );
    settle();
  };

  const before = items.filter((item) => !item.hidden);
  gsap.killTweensOf(items);
  if (!before.length) return arrive();
  gsap.to(before, { opacity: 0, y: 10, duration: 0.18, ease: 'power1.in', onComplete: arrive });
}

export function initFilter(scope: ParentNode, still: boolean) {
  scope.querySelectorAll<HTMLElement>('[data-filter-chips]').forEach((group) => {
    if (wired.has(group)) return;
    wired.add(group);
    const target = document.querySelector<HTMLElement>(group.dataset.filterChips || '');
    const state = target ? stateOf(target) : null;
    const pressed = buttonsOf(group).find((b) => b.getAttribute('aria-pressed') === 'true');
    state?.groups.set(group, pressed?.dataset.filter ?? 'all');

    // a choice kept in the address (?kind=research): take it on load, without motion
    const param = group.dataset.filterParam;
    if (state && param) {
      const wanted = new URLSearchParams(location.search).get(param);
      const button = wanted ? buttonFor(group, wanted) : undefined;
      if (button && button !== pressed) {
        press(group, button, false);
        apply(state, wanted!, false, true);
      }
    }

    group.addEventListener('click', (event) => {
      let chip = (event.target as Element).closest<HTMLElement>('[data-filter]');
      if (!chip || !group.contains(chip)) return;
      if (chip.getAttribute('aria-pressed') === 'true') {
        // pressing the pressed one again: back to 'all' where the group allows it
        if (!group.hasAttribute('data-filter-toggle') || (chip.dataset.filter ?? 'all') === 'all') return;
        chip = buttonFor(group, 'all') ?? chip;
        if (chip.getAttribute('aria-pressed') === 'true') return;
      }
      press(group, chip);
      const value = chip.dataset.filter ?? 'all';
      if (!target || !state) return;
      apply(state, value, true, still);
    });
  });
}
