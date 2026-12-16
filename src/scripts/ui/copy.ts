// data-copy: pressing copies a value instead of (or before) following a link.
//
//   <button type="button" data-copy="dhbae07" data-copy-done="dhbae07 복사됨">
//     <span data-copy-label>카카오톡 dhbae07</span>
//   </button>
//   <a href="mailto:…" data-copy="…" data-copy-done="… 복사됨">…</a>    a link stays a link without script
//   <p data-copy-status aria-live="polite" class="visually-hidden"></p>   nearest one (same block) announces it
//
//   data-copy-done   what the label says for a moment after copying, and what is announced
// The element gets [data-copied] for ~2.4s (style it: a check mark, a colour). Modifier clicks keep
// the link's own behaviour. If the clipboard is refused, a link is followed as usual.
const HOLD = 2400;
const timers = new WeakMap<Element, number>();

async function write(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = (document as unknown as { execCommand(command: string): boolean }).execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

let installed = false;

export function initCopy() {
  if (installed) return;
  installed = true;
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    const el = (event.target as Element | null)?.closest?.<HTMLElement>('[data-copy]');
    if (!el) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const value = el.dataset.copy ?? '';
    void write(value).then((ok) => {
      if (!ok) {
        if (el instanceof HTMLAnchorElement) window.location.href = el.href;
        return;
      }
      const label = el.querySelector<HTMLElement>('[data-copy-label]');
      const done = el.dataset.copyDone ?? value;
      if (label && label.dataset.copyIdle === undefined) label.dataset.copyIdle = label.textContent ?? '';
      el.setAttribute('data-copied', '');
      if (label) label.textContent = done;
      const status =
        el.parentElement?.closest('footer, section, [data-copy-scope], body')?.querySelector<HTMLElement>('[data-copy-status]') ?? null;
      if (status) status.textContent = done;
      window.clearTimeout(timers.get(el));
      timers.set(
        el,
        window.setTimeout(() => {
          el.removeAttribute('data-copied');
          if (label) label.textContent = label.dataset.copyIdle ?? '';
          if (status) status.textContent = '';
        }, HOLD),
      );
    });
  });
}
