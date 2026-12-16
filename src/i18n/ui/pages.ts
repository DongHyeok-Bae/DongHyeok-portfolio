// UI strings for sections and pages, owned by the assembly stream. One file per section or page in
// ./pages/, each owned by the agent that builds that section; add keys only to your own file.
//
//   ./pages/hero.ts      'hero.*'      home chapter top          ./pages/archive.ts   'archive.*'   /archive
//   ./pages/magno.ts     'magno.*'     home chapter magno        ./pages/work.ts      'work.*'      /work/<id>
//   ./pages/clients.ts   'clients.*'   home chapter clients      ./pages/company.ts   'company.*'   /magno
//   ./pages/products.ts  'products.*'  home chapter products     ./pages/notfound.ts  'notfound.*'  404
//   ./pages/research.ts  'research.*'  home chapter research
//   ./pages/build.ts     'build.*'     home chapter build
//   ./pages/proof.ts     'proof.*'     home chapter proof
//   ./pages/contact.ts   'contact.*'   home chapter contact
//
// Every entry is { ko, en }. Korean ends in noun form; English is short and plain (CLAUDE.md, 문구).
// Shared words (chapter names, natures, statuses, labels, buttons) are in ./core.ts — reuse them.

import { hero } from './pages/hero';
import { magno } from './pages/magno';
import { clients } from './pages/clients';
import { products } from './pages/products';
import { research } from './pages/research';
import { build } from './pages/build';
import { proof } from './pages/proof';
import { contact } from './pages/contact';
import { archive } from './pages/archive';
import { work } from './pages/work';
import { company } from './pages/company';
import { notfound } from './pages/notfound';

export const pages = {
  ...hero,
  ...magno,
  ...clients,
  ...products,
  ...research,
  ...build,
  ...proof,
  ...contact,
  ...archive,
  ...work,
  ...company,
  ...notfound,
} as const;
