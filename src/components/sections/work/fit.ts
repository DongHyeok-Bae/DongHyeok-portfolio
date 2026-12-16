// Size a giant Hahmlet 800 title from its length, at build time. Owned by U3 (hero, work pages).
//
// Advances are measured in Chrome (Hahmlet Variable 800, tracking −0.04em) and rounded up a little:
// a–z 0.55em on average (wide ones up to 0.65), A–Z 0.78 (M, W, G, O up to 0.9), digits 0.60,
// Hangul 0.91. The fit leaves a few per cent spare, so a title never touches its column edge and
// never has to break inside a word.

const advance = (c: string) =>
  /[가-힣]/.test(c)
    ? 0.96
    : /[MWGOQDCNH]/.test(c)
      ? 0.9
      : /[A-Z]/.test(c)
        ? 0.8
        : /[mw]/.test(c)
          ? 0.86
          : /[a-z]/.test(c)
            ? 0.6
            : /[0-9]/.test(c)
              ? 0.64
              : /\s/.test(c)
                ? 0.27
                : 0.42;

/** Width of one word or line in em. */
export const emWidth = (text: string) => Array.from(text).reduce((s, c) => s + advance(c), 0);

/**
 * Best split of a title into 1–`max` lines: as large as fits `column` per cent of the container
 * (cqi), never above `ceiling`. Prefers fewer lines while the size stays at `enough` or more.
 */
export function fitTitle(title: string, opts: { column?: number; ceiling?: number; enough?: number; max?: number } = {}) {
  const { column = 92, ceiling = 30, enough = 11, max = 3 } = opts;
  const words = title.trim().split(/\s+/).filter(Boolean);
  const wordEm = words.map(emWidth);
  const SPACE = 0.27;
  const widest = (k: number) => {
    const n = wordEm.length;
    if (k >= n) return Math.max(...wordEm);
    let best = Infinity;
    const go = (from: number, left: number, worst: number) => {
      if (left === 1) {
        const line = wordEm.slice(from).reduce((s, w) => s + w, 0) + SPACE * (n - from - 1);
        best = Math.min(best, Math.max(worst, line));
        return;
      }
      for (let to = from + 1; to <= n - left + 1; to++) {
        const line = wordEm.slice(from, to).reduce((s, w) => s + w, 0) + SPACE * (to - from - 1);
        if (Math.max(worst, line) < best) go(to, left - 1, Math.max(worst, line));
      }
    };
    go(0, k, 0);
    return best;
  };
  let lines = 1;
  let fit = Math.min(ceiling, column / widest(1));
  for (let k = 2; k <= Math.min(max, words.length) && fit < enough; k++) {
    const f = Math.min(ceiling, column / widest(k));
    if (f > fit) {
      fit = f;
      lines = k;
    }
  }
  return { fit, lines, longest: Math.max(...wordEm) };
}
