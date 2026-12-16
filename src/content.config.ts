import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

/**
 * Entry id = the file name without folder or extension, so the chapters and
 * questions generated into `manual/` (see scripts/import-manual.mjs) keep the
 * same ids, and URLs, as files at the top level.
 */
const fileId = ({ entry }: { entry: string }) => entry.replace(/^.*\//, '').replace(/\.[^.]+$/, '');

/**
 * Chapters — the study content. One MDX file per chapter under
 * `src/content/chapters`: hand-written ones at the top level, the manual's in
 * the git-ignored `manual/` folder written by `npm run content:import`. Prose lives in the body (sections are `## H2`
 * headings); the practice questions for each chapter live in a separate file
 * under `src/questions/<slug>.ts` (see src/questions/index.ts).
 *
 * The entry `id` is the file name without extension, e.g.
 * `01-que-es-conducir`, which is also the URL slug (`/capitulos/<id>`).
 */
const chapters = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/chapters', generateId: fileId }),
  schema: z.object({
    /** Zero-padded chapter number shown in the UI, e.g. "01". */
    num: z.string(),
    /** Chapter title. */
    title: z.string(),
    /** One-sentence description shown on cards and the chapter overview. */
    blurb: z.string(),
    /** Sort order within the manual. */
    order: z.number(),
    /** Set false to hide from navigation while drafting. */
    draft: z.boolean().default(false),
  }),
});

/**
 * A single practice question. Validated at build time, so a malformed question
 * fails `astro build` instead of shipping broken. This object is the content
 * contract the future Rust API / relational DB mirrors field-for-field
 * (id = PK, options → child table keyed by option id, answer → FK to option id).
 */
const questionSchema = z
  .object({
    /** Globally-unique, STABLE id (e.g. "01-03"). Never renumber — future analytics rows point here. */
    id: z.string(),
    /** The question prompt. */
    q: z.string().min(1),
    /** 2–6 answer options; ids are stable + unique within the question. */
    options: z
      .array(z.object({ id: z.string().min(1), text: z.string().min(1) }))
      .min(2)
      .max(6),
    /** Option id of the correct answer (must match one of `options`). */
    answer: z.string().min(1),
    /** Explanation shown after answering. */
    why: z.string().min(1),
    /**
     * Title of the section this question comes from. Must match a `## H2`
     * heading in the chapter MDX so the "Fuente" deep link resolves.
     */
    src: z.string().min(1),
    /** Difficulty: 1 = Fácil, 2 = Media, 3 = Difícil. Defaults to 2. */
    d: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(2),
    /** Optional analytics facets — seed for the future "weak topics" view. */
    tags: z.array(z.string()).default([]),
  })
  .refine((x) => new Set(x.options.map((o) => o.id)).size === x.options.length, {
    message: 'option ids must be unique within a question',
    path: ['options'],
  })
  .refine((x) => x.options.some((o) => o.id === x.answer), {
    message: 'answer must match one of the option ids',
    path: ['answer'],
  });

/**
 * Questions — the practice pool. One JSON file per chapter under
 * `src/content/questions` (synced from the standalone content repo), each an
 * entry `{ chapter, questions[] }`. The chapter FK lives once at the file level;
 * the adapter (`questionsFor` in src/questions/index.ts) stamps it onto each
 * question as it flattens the pool.
 */
const questions = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/questions', generateId: fileId }),
  schema: z.object({
    /** Chapter slug these questions belong to (FK → chapters collection). */
    chapter: z.string(),
    questions: z.array(questionSchema).min(1),
  }),
});

export const collections = { chapters, questions };
