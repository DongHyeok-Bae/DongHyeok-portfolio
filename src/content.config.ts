// Content schema. Owned by the main (orchestrating) session.
// Sub-sessions: write entries that fit this schema. If a field is missing,
// say so in your report instead of editing this file.
//
// Every entry is one Markdown file whose frontmatter holds the data.
// Image fields take a path relative to the entry file, e.g.
//   cover: ../../assets/photos/<slug>/<name>.webp
// The Markdown body is optional and is not rendered on the surface.

import { defineCollection, type SchemaContext } from 'astro:content';
import type { FilmId } from './data/films';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

type ImageFn = SchemaContext['image'];

// ════════════════════════════════════════════════════════════════════════════
// Collections (bilingual, 2026-12 overhaul). The pages read these four:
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
// Film ids (src/data/films.ts FilmId): the films, plus the GIF-style short loops (loop-*) and the
// TalkSensei reels (talksensei-reel-<n>) added 2026-12-17. A film without a rendered JSON simply does not show.
const FILM_ID = /^(ax-use|ax-rounds|ax-judge|magno-convert|magno-evac|magno-versions|p2200|talksensei|festa-wink|festa-cheer|loop-[a-z0-9-]+|talksensei-reel-[0-9]+)$/;
const filmId = z.custom<FilmId>((v) => typeof v === 'string' && FILM_ID.test(v), { message: 'Unknown film id' });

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

export const collections = { activities, works, company, stack };
