// UI strings, merged from one file per owner so parallel work never edits the same file:
//   ui/core.ts        main session: navigation, chapters, natures, statuses, dates, shared buttons
//   ui/components.ts  design-system stream: device frames, films, cursor, language switch, lightbox …
//   ui/pages.ts       assembly stream: section and page copy that is not content data
// Every entry is { ko, en }. Korean copy ends in noun form; no metaphors (see CLAUDE.md, 문구).

import { core } from './ui/core';
import { components } from './ui/components';
import { pages } from './ui/pages';

export const ui = { ...core, ...components, ...pages } as const;
export type UiKey = keyof typeof ui;
