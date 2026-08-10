import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

/**
 * Chapters — the study content. One MDX file per chapter under
 * `src/content/chapters`. Prose lives in the body (sections are `## H2`
 * headings); the practice questions for each chapter live in a separate file
 * under `src/questions/<slug>.ts` (see src/questions/index.ts).
 *
 * The entry `id` is the file name without extension, e.g.
 * `01-que-es-conducir`, which is also the URL slug (`/capitulos/<id>`).
 */
const chapters = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/chapters' }),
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

export const collections = { chapters };
