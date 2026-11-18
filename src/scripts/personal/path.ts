// 이력 계단 (src/components/sections/personal/Path.astro): each step lands when it scrolls in.
// The section is "armed" here first, so the steps are hidden only if this script is running.
// Leaving a step above the screen keeps it built; a step that has not been reached yet waits.

const section = document.querySelector<HTMLElement>('[data-path]');

if (section && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const steps = Array.from(section.querySelectorAll<HTMLElement>('.stair-step'));
  section.setAttribute('data-armed', '');

  const seen = new IntersectionObserver(
    (entries) => {
      // several steps entering in one frame land one after another, lowest on screen first
      const entering = entries.filter((e) => e.isIntersecting).sort((a, b) => b.boundingClientRect.top - a.boundingClientRect.top);
      entering.forEach((entry, i) => {
        const step = entry.target as HTMLElement;
        seen.unobserve(step);
        for (const part of Array.from(step.children) as HTMLElement[]) part.style.transitionDelay = `${Math.min(i, 6) * 70}ms`;
        step.setAttribute('data-landed', '');
        setTimeout(() => {
          for (const part of Array.from(step.children) as HTMLElement[]) part.style.transitionDelay = '';
        }, 1200);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.15 },
  );
  steps.forEach((step) => seen.observe(step));
}

export {};
