// Copy-to-clipboard rows of the contact block (src/components/sections/magno/Contact.astro).
//
//   <a href="mailto:…" data-magno-copy="…">        pressing copies instead of opening mail
//     … <span data-copy-label>복사</span>
//   </a>
//   <p data-magno-copy-status aria-live="polite">   says what was copied, for screen readers
//
// Without this script the email row is still a working mailto link.
const HOLD = 2400;
const timers = new WeakMap<Element, number>();

async function write(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // older browsers, or a page that is not allowed to use the clipboard API
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      // deprecated, but still the only way where the async clipboard API is refused
      ok = (document as unknown as { execCommand(command: string): boolean }).execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

function wire(el: HTMLElement) {
  const label = el.querySelector<HTMLElement>('[data-copy-label]');
  const idle = label?.textContent ?? '';
  const status = el.closest('[data-magno-contact]')?.querySelector<HTMLElement>('[data-magno-copy-status]');

  el.addEventListener('click', (event) => {
    // let people open the link in a new tab or their mail app on purpose
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const value = el.dataset.magnoCopy ?? '';
    write(value).then((ok) => {
      if (!ok) {
        if (el instanceof HTMLAnchorElement) window.location.href = el.href;
        return;
      }
      el.setAttribute('data-copied', '');
      if (label) label.textContent = '복사됨';
      if (status) status.textContent = `${el.dataset.copyName ?? ''} ${value} 복사됨`.trim();
      window.clearTimeout(timers.get(el));
      timers.set(
        el,
        window.setTimeout(() => {
          el.removeAttribute('data-copied');
          if (label) label.textContent = idle;
          if (status) status.textContent = '';
        }, HOLD),
      );
    });
  });
}

document.querySelectorAll<HTMLElement>('[data-magno-copy]').forEach(wire);
