// Content schema. Owned by the main (orchestrating) session.
// Sub-sessions: write entries that fit this schema. If a field is missing,
// say so in your report instead of editing this file.
//
// Every entry is one Markdown file whose frontmatter holds the data.
// Image fields take a path relative to the entry file, e.g.
//   cover: ../../assets/photos/magno/viewer-hotel.webp
// The Markdown body is optional and is not rendered on the surface.

import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

type ImageFn = SchemaContext['image'];

/** One photo. `caption` is a single short line shown under the photo. */
const photo = (image: ImageFn) =>
  z.object({
    src: image(),
    alt: z.string().min(1),
    caption: z.string().max(60).optional(),
    kind: z
      .enum(['screen', 'render', 'diagram', 'photo', 'document', 'compare'])
      .default('screen'),
    /** Who made it, when it is not the owner's own work (team-made, generated). Shown small. */
    credit: z.string().max(40).optional(),
  });

/** A short clip in /public/clips. Never autoplays: poster first, click to play. */
const clip = (image: ImageFn) =>
  z.object({
    src: z.string().startsWith('/clips/'),
    poster: image(),
    label: z.string().max(40),
    /** What the clip shows, for people who cannot see it. */
    alt: z.string().optional(),
    seconds: z.number().positive().max(20),
  });

const oneLine = z.string().min(1).max(90);

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      titleEn: z.string().optional(),
      /** Lower comes first inside its tier. */
      order: z.number(),
      /** featured = big card + full detail page, architecture = coursework, minor = small card. */
      tier: z.enum(['featured', 'architecture', 'minor']),
      categories: z
        .array(z.enum(['ai-vision', 'live-service', 'architecture', 'attempt']))
        .min(1),
      status: z.enum(['live', 'done', 'paused']),
      /** Display text, e.g. "2026.01 – 진행 중". */
      period: z.string(),
      year: z.number().int(),
      role: z.string(),
      team: z.string().optional(),
      /** The only sentence shown on the surface. */
      oneLiner: z.string().min(1).max(60),
      problem: oneLine.optional(),
      approach: oneLine.optional(),
      result: oneLine.optional(),
      client: z
        .object({ name: z.string(), logo: image().optional() })
        .optional(),
      /** Up to four numbers. `source` is the evidence path and is never rendered. */
      facts: z
        .array(z.object({ value: z.string(), label: z.string(), source: z.string() }))
        .max(4)
        .default([]),
      /** Version history, shown as density (ver0 → ver1.5 → verA2). */
      versions: z
        .array(z.object({ name: z.string(), date: z.string(), note: z.string().max(60).optional() }))
        .default([]),
      /** Official spellings: React, Next.js, FastAPI, PyTorch, Three.js … */
      stack: z.array(z.string()).default([]),
      tools: z.array(z.string()).default([]),
      links: z.array(z.object({ label: z.string(), href: z.url() })).default([]),
      cover: image(),
      coverAlt: z.string().min(1),
      gallery: z.array(photo(image)).default([]),
      clips: z.array(clip(image)).default([]),
      /** Which process motion graphic explains this project. */
      motion: z.enum(['magno', 'ax', 'p2200', 'talksensei']).optional(),
      /** Open questions for the owner. Never rendered. */
      needsConfirm: z.array(z.string()).default([]),
    }),
});

const career = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/career' }),
  schema: ({ image }) =>
    z.object({
      /** "YYYY" or "YYYY.MM". */
      date: z.string(),
      /**
       * yyyymm number used for sorting, e.g. 202610. When two entries share a month,
       * give the day as yyyymmdd (e.g. 20261102) so the order does not depend on file names;
       * a bare yyyymm sorts before every day of that month.
       */
      sort: z.number().int(),
      title: z.string().max(50),
      note: z.string().max(60).optional(),
      kind: z.enum([
        'education',
        'military',
        'venture',
        'client',
        'award',
        'program',
        'research',
        'talk',
        'project',
      ]),
      /** built = solid step, ongoing = river-lit step, crumbled = dashed ghost step (name and year only). */
      state: z.enum(['built', 'ongoing', 'crumbled']),
      /** Project entry id (file name without .md), if this step links to one. */
      project: z.string().optional(),
      photos: z.array(photo(image)).default([]),
      needsConfirm: z.array(z.string()).default([]),
    }),
});

const awards = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/awards' }),
  schema: ({ image }) =>
    z.object({
      /** "YYYY.MM" or "YYYY.MM.DD". */
      date: z.string(),
      sort: z.number().int(),
      title: z.string(),
      /** e.g. "대상", "장려상". Empty for certificates and talks. */
      grade: z.string().optional(),
      host: z.string().optional(),
      /** One short line: work title, venue, or result detail. */
      note: z.string().max(60).optional(),
      kind: z.enum(['award', 'certificate', 'talk', 'paper']),
      project: z.string().optional(),
      photos: z.array(photo(image)).default([]),
      /** false = hold back from the page until the owner confirms the details. */
      confirmed: z.boolean().default(true),
      needsConfirm: z.array(z.string()).default([]),
    }),
});

const skills = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/skills' }),
  schema: ({ image }) =>
    z.object({
      group: z.enum(['dev', 'domain', 'tool']),
      /** Sub-heading inside the group, e.g. "프런트엔드", "구조", "BIM". */
      area: z.string(),
      name: z.string(),
      order: z.number(),
      /** Other spellings used in project `stack` / `tools` lists. */
      aliases: z.array(z.string()).default([]),
      note: z.string().max(60).optional(),
      /** Evidence path in the vault. Never rendered. */
      evidence: z.string(),
      photos: z.array(photo(image)).default([]),
      needsConfirm: z.array(z.string()).default([]),
    }),
});

const magno = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/magno' }),
  schema: ({ image }) =>
    z.discriminatedUnion('kind', [
      z.object({
        kind: z.literal('profile'),
        name: z.string(),
        tagline: z.string().max(60),
        definition: oneLine,
        logo: image(),
        symbol: image().optional(),
        site: z.url(),
        /** What works today / what comes next. One line each. */
        now: z.array(oneLine).default([]),
        next: z.array(oneLine).default([]),
        culture: z
          .array(z.object({ title: z.string(), oneLiner: oneLine }))
          .default([]),
        needsConfirm: z.array(z.string()).default([]),
      }),
      z.object({
        kind: z.literal('milestone'),
        date: z.string(),
        sort: z.number().int(),
        title: z.string().max(50),
        note: z.string().max(60).optional(),
        state: z.enum(['built', 'ongoing']),
        photos: z.array(photo(image)).default([]),
        needsConfirm: z.array(z.string()).default([]),
      }),
      z.object({
        kind: z.literal('pillar'),
        order: z.number(),
        title: z.string(),
        oneLiner: z.string().max(60),
        /** Project entry ids. */
        projects: z.array(z.string()).default([]),
        photos: z.array(photo(image)).default([]),
        needsConfirm: z.array(z.string()).default([]),
      }),
      z.object({
        kind: z.literal('fact'),
        order: z.number(),
        value: z.string(),
        label: z.string(),
        source: z.string(),
        needsConfirm: z.array(z.string()).default([]),
      }),
    ]),
});

// ════════════════════════════════════════════════════════════════════════════
// 2026-12 overhaul collections (bilingual). The collections above are the old site and are
// removed in the assembly step together with their sections. New pages read only these four:
//   activities  every activity once, grouped by nature (home chapters + /archive)
//   works       detail pages /work/<id> and /en/work/<id>
//   company     MAGNO profile, pillars and facts (/magno)
//   stack       skills and tools, grouped, no counts
// Content rules (CLAUDE.md, 문구·사람 표기): noun-form Korean, plain English, facts with `source`,
// never render `source` / `needsConfirm`.
// ════════════════════════════════════════════════════════════════════════════

/** A { ko, en } pair. English gets ~1.8× the Korean length budget. */
const l10n = (max = 400) =>
  z.object({
    ko: z.string().min(1).max(max),
    en: z.string().min(1).max(Math.round(max * 1.8)),
  });

/** One photo, bilingual. */
const photo2 = (image: ImageFn) =>
  z.object({
    src: image(),
    alt: l10n(200),
    caption: l10n(60).optional(),
    kind: z.enum(['screen', 'render', 'diagram', 'photo', 'document', 'compare']).default('screen'),
    /** Show inside a device frame (components/ui/DeviceFrame.astro). */
    device: z.enum(['phone', 'laptop', 'browser']).optional(),
    /** Who made it, when it is not the owner's own work. Shown small. */
    credit: l10n(40).optional(),
  });

/** A short clip in /public/clips, bilingual. Click to play. */
const clip2 = (image: ImageFn) =>
  z.object({
    src: z.string().startsWith('/clips/'),
    poster: image(),
    label: l10n(40),
    alt: l10n(200).optional(),
    seconds: z.number().positive().max(20),
  });

const fact2 = z.object({ value: z.string(), label: l10n(40), source: z.string() });
const link2 = z.object({ label: l10n(40), href: z.url() });
/** 'YYYY', 'YYYY.MM' or 'YYYY.MM.DD'. */
const ymd = z.string().regex(/^\d{4}(\.\d{2}(\.\d{2})?)?$/);
const filmId = z.enum(['ax-use', 'ax-rounds', 'magno-convert', 'magno-evac', 'magno-versions', 'p2200', 'talksensei']);

const NATURES = ['company', 'product', 'client', 'research', 'build', 'award', 'talk', 'program', 'service', 'stopped'] as const;

const activities = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/activities' }),
  schema: ({ image }) =>
    z.object({
      /** What kind of activity this is. Groups /archive and picks the type icon. */
      nature: z.enum(NATURES),
      /**
       * flagship = big block on home, major = card on home, minor = archive card,
       * line = one line (name and year) — stopped attempts and the unreached-contests count.
       */
      weight: z.enum(['flagship', 'major', 'minor', 'line']),
      /** Home chapter this appears in (src/data/profile.ts homeChapters), if any. */
      chapter: z.enum(['magno', 'clients', 'products', 'research', 'build', 'proof']).optional(),
      /** Order inside its chapter / group, lower first. */
      order: z.number().default(100),
      start: ymd,
      /** Omit for a single date; 'now' while ongoing. */
      end: z.union([ymd, z.literal('now')]).optional(),
      /** yyyymmdd, newest first in /archive. */
      sort: z.number().int(),
      status: z.enum(['live', 'ongoing', 'done', 'stopped']).default('done'),
      title: l10n(60),
      /** The one line under the title. Noun form. */
      line: l10n(90).optional(),
      /** Award grade, e.g. 대상 / Grand Prize. */
      grade: l10n(40).optional(),
      /** Host, venue or organiser. */
      host: l10n(60).optional(),
      role: l10n(60).optional(),
      team: l10n(30).optional(),
      client: z.object({ name: l10n(40), logo: image().optional() }).optional(),
      facts: z.array(fact2).max(4).default([]),
      photos: z.array(photo2(image)).default([]),
      films: z.array(filmId).default([]),
      /** works entry id, when there is a detail page. */
      work: z.string().optional(),
      links: z.array(link2).default([]),
      /** Lane on the /magno schedule chart (2026 company timeline), if it belongs there. */
      lane: z.enum(['engine', 'ax', 'p2200', 'stage']).optional(),
      /** Icon name from src/icons/icons.ts; defaults to the nature icon. */
      icon: z.string().optional(),
      /** Vault evidence path. Never rendered. */
      source: z.string(),
      needsConfirm: z.array(z.string()).default([]),
    }),
});

const works = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/works' }),
  schema: ({ image }) =>
    z.object({
      title: l10n(40),
      order: z.number(),
      nature: z.enum(NATURES),
      status: z.enum(['live', 'ongoing', 'done', 'stopped']),
      start: ymd,
      end: z.union([ymd, z.literal('now')]).optional(),
      role: l10n(60),
      team: l10n(30).optional(),
      oneLiner: l10n(70),
      problem: l10n(90).optional(),
      approach: l10n(90).optional(),
      result: l10n(90).optional(),
      client: z.object({ name: l10n(40), logo: image().optional() }).optional(),
      facts: z.array(fact2).max(4).default([]),
      versions: z.array(z.object({ name: z.string(), date: ymd, note: l10n(60).optional() })).default([]),
      stack: z.array(z.string()).default([]),
      tools: z.array(z.string()).default([]),
      links: z.array(link2).default([]),
      cover: image(),
      coverAlt: l10n(200),
      gallery: z.array(photo2(image)).default([]),
      clips: z.array(clip2(image)).default([]),
      films: z.array(filmId).default([]),
      /** Which process motion graphic (src/motion/*) explains this work. */
      motion: z.enum(['magno', 'ax', 'p2200', 'talksensei']).optional(),
      source: z.string(),
      needsConfirm: z.array(z.string()).default([]),
    }),
});

const company = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/company' }),
  schema: ({ image }) =>
    z.discriminatedUnion('kind', [
      z.object({
        kind: z.literal('profile'),
        name: z.string(),
        tagline: l10n(60),
        definition: l10n(90),
        logo: image(),
        symbol: image().optional(),
        site: z.url(),
        /** What works today. One line each. No plans or internal strategy. */
        now: z.array(l10n(90)).default([]),
        source: z.string(),
        needsConfirm: z.array(z.string()).default([]),
      }),
      z.object({
        kind: z.literal('pillar'),
        order: z.number(),
        title: l10n(30),
        oneLiner: l10n(70),
        /** works entry ids */
        works: z.array(z.string()).default([]),
        photos: z.array(photo2(image)).default([]),
        source: z.string(),
        needsConfirm: z.array(z.string()).default([]),
      }),
      z.object({
        kind: z.literal('fact'),
        order: z.number(),
        value: z.string(),
        label: l10n(40),
        source: z.string(),
        needsConfirm: z.array(z.string()).default([]),
      }),
    ]),
});

const stack = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/stack' }),
  schema: z.object({
    group: z.enum(['dev', 'domain', 'tool']),
    area: l10n(30),
    /** Official spelling. Korean domain names get a pair via `nameKo`. */
    name: z.string(),
    nameKo: z.string().optional(),
    order: z.number(),
    aliases: z.array(z.string()).default([]),
    /** works entry ids that show this skill in use. */
    works: z.array(z.string()).default([]),
    source: z.string(),
  }),
});

export const collections = { projects, career, awards, skills, magno, activities, works, company, stack };
