// Shared shape of the page and section string files in this folder.
// Each file exports one object whose keys all start with the file's prefix ('magno.', 'work.' …);
// `satisfies Record<`<prefix>.${string}`, Pair>` makes TypeScript reject a key without it, so two
// files can never define the same key.

export type Pair = { readonly ko: string; readonly en: string };
