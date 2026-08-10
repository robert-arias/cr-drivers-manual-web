import { getCollection } from 'astro:content';
import type { Question } from '@/lib/types';

/**
 * Content adapter — the ONE place that knows where questions come from.
 *
 * Today they are a JSON data collection (`src/content/questions/*.json`, itself
 * synced from the standalone content repo). When a Rust API or database backs
 * the content later, only this file changes; every caller keeps using
 * `questionsFor`. `getCollection` is memoised per build, so calling this once
 * per chapter is cheap.
 */
export async function questionsFor(slug: string): Promise<Question[]> {
  const all = await getCollection('questions');
  return all
    .filter((entry) => entry.data.chapter === slug)
    .flatMap((entry) =>
      // Stamp the file-level chapter FK onto each question so the runtime shape
      // (and any future DB import) carries it per-row.
      entry.data.questions.map((q) => ({ ...q, chapter: entry.data.chapter }) as Question),
    )
    .sort((a, b) => a.id.localeCompare(b.id));
}
