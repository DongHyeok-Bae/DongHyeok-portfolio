// 어린 나: a small, quiet silhouette at the foot of the stairs, looking up.
// No face, no smile, natural proportions (head about 1/6 of the height). One solid shape plus thin lines.
// Three poses for the owner to choose from; `childDefault` is the one the site uses.
//
// Each pose is drawn in its own box with the feet (or the seat) resting on `ground`.
// Classes: cm-fill = solid in currentColor, cm-line = thin line, cm-dim = thinner, dimmer line.

export interface ChildPose {
  /** Korean name shown on the concept sheet. */
  name: string;
  /** viewBox width and height. */
  box: [number, number];
  /** y of the line the figure stands or sits on. */
  ground: number;
  /** Where the eyes are: a sight line can start here. */
  eye: [number, number];
  /** The figure. */
  body: string;
  /** What the figure rests on (a step), drawn with lines. Optional. */
  prop?: string;
}

/** A head in profile facing right (skull, brow, a slight nose, chin), centred on 0,0, about 8.6 × 9.8. */
const PROFILE =
  'M-.4-5C1.8-5 3.4-3.9 3.8-2.2L4-1.2 4.7.3 3.9.8 3.8 1.9C3.7 3 3 3.9 1.8 4.2.6 4.5-.6 4.2-1.4 3.4-3.2 2.8-4.5 1-4.5-1-4.5-3.4-2.8-5-.4-5Z';
const head = (x: number, y: number, tilt: number) =>
  `<path class="cm-fill" transform="translate(${x} ${y}) rotate(${tilt})" d="${PROFILE}"/>`;

export const childPoses = {
  /** 뒷모습: standing, seen from behind, head tipped back. */
  back: {
    name: '뒷모습',
    box: [40, 64],
    ground: 60.2,
    eye: [23, 8.5],
    body: `
<ellipse class="cm-fill" cx="20.5" cy="12.1" rx="4.1" ry="4.5" transform="rotate(10 20.5 12.1)"/>
<g transform="translate(20) scale(.8 1) translate(-20)"><path class="cm-fill" d="M17.9 16.2C16.5 16.9 15 17.6 14.1 18.7C13.4 19.6 13.3 21 13.4 22.5L14.7 23.2C14.5 29 14.1 35 13.8 40.6Q20 42.4 26.2 40.6C25.9 35 25.5 29 25.3 23.2L26.6 22.5C26.7 21 26.6 19.6 25.9 18.7C25 17.6 23.7 16.9 22.3 16.2Z"/>
<path class="cm-fill" d="M13.5 19.4C12.5 21.5 12 25 11.9 29L11.7 34.8C11.7 36.4 12.2 37.4 12.9 37.4C13.6 37.4 14 36.4 14 34.8L14.7 23.2ZM26.5 19.4C27.5 21.5 28 25 28.1 29L28.2 34C28.2 35.6 27.7 36.6 27 36.6C26.3 36.6 25.9 35.6 25.9 34L25.3 23.2Z"/></g>
<path class="cm-fill" d="M15.3 40.9L19.5 41.5L19.2 57L19.4 59.5Q19.4 60.2 18.7 60.2H14.9Q14.2 60.2 14.5 59.5L15.9 56.8ZM24.7 40.9L20.5 41.5L20.8 57L20.9 59.5Q20.9 60.2 21.7 60.2H25.7Q26.4 60.2 26 59.5L24.3 56.8Z"/>`,
  },
  /** 옆모습: standing, chin lifted, hands held behind the back. */
  side: {
    name: '옆모습',
    box: [40, 64],
    ground: 60.2,
    eye: [26, 8.5],
    body: `
${head(20.9, 11.5, -20)}
<path class="cm-fill" d="M18.3 14.6L21.7 16.2L21.9 18.8L17.3 18.5Z"/>
<path class="cm-fill" d="M17.2 17.6C18.8 17 20.6 17.1 21.8 17.9C23 19.5 23.5 22.5 23.5 26C23.5 30 23.9 36 24.7 41.5Q19.8 42.9 14.9 41.3C15.6 36.5 16 32.5 15.9 29.5C15.4 26 15.2 21.8 15.9 19.6C16.2 18.7 16.6 18 17.2 17.6Z"/>
<path class="cm-fill" d="M17 19.2C15.2 21.5 13.9 24.8 13.7 27.6C13.6 29.6 14.4 31.8 15.6 33.6L17 32.6L16.6 27.8L17.6 21.2Z"/>
<path class="cm-fill" d="M15.9 41.4L19.6 42.1L19 51L18.6 57.2L21.2 59.3Q21.6 60.2 20.7 60.2H15.4L15.9 57L15.6 50ZM19.4 42L23.6 41.7L23.4 50.5L22.6 57.2L25.4 59.3Q25.9 60.2 24.9 60.2H19.6L20 57L19.8 50Z"/>`,
  },
  /** 앉은 모습: sitting on the edge of the first step, leaning back on one hand, looking up. */
  seat: {
    name: '첫 단에 앉은 모습',
    box: [48, 64],
    ground: 46,
    eye: [26.5, 20.5],
    body: `
${head(21, 24.2, -24)}
<path class="cm-fill" d="M18.6 27.4L22 28.9L22.2 31H17.9Z"/>
<path class="cm-fill" d="M18.2 45.8C16.6 41 16 36 16.8 31.4C17.2 30.2 18.6 29.6 20.4 29.8C22.2 30 23.2 31 23.4 32.4C23.8 36.5 23.6 41 23.4 45.8Z"/>
<path class="cm-fill" d="M17.3 31.4C15.3 35.4 13.1 40.4 11.4 45.8H14.3C15.5 42 17.3 38 19.1 34.8Z"/>
<path class="cm-fill" d="M19.5 41.5L29.8 41.1Q31.9 41.2 31.9 43.3V45.8H19.5Z"/>
<path class="cm-fill" d="M28.3 43H31.9L31.5 55.6L34.1 57.5Q34.6 58.4 33.6 58.4H28.4L28.7 55.4ZM31.5 44.5L33.9 44L33.6 53.4L36 55.2Q36.4 56 35.5 56H32.2Z"/>`,
    prop: `<path class="cm-line" d="M2 46H25.2V62H47"/>`,
  },
} satisfies Record<string, ChildPose>;

export type ChildPoseName = keyof typeof childPoses;

/** The pose used across the site until the owner picks one. */
export const childDefault: ChildPoseName = 'seat';
