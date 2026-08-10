import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { QUESTIONS } from './index';

/**
 * Guards the by-convention coupling between practice questions and prose: every
 * `question.src` must string-match a `## H2` section heading in that chapter's
 * MDX, so the "Fuente" deep link resolves. This catches a renamed/removed
 * heading at test time instead of as a dead link at runtime.
 */

const chaptersDir = fileURLToPath(new URL('../content/chapters', import.meta.url));

/** Raw `## ` headings (not `###`), trimmed — mirrors the section titles. */
function sectionTitles(slug: string): string[] {
  const file = `${chaptersDir}/${slug}.mdx`;
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((line) => /^##(?!#)\s+(.+?)\s*$/.exec(line)?.[1])
    .filter((t): t is string => Boolean(t));
}

describe('question ↔ chapter-heading coupling', () => {
  const slugs = Object.keys(QUESTIONS);

  it('registers at least one chapter', () => {
    expect(slugs.length).toBeGreaterThan(0);
  });

  it.each(slugs)('%s: every question.src matches a section heading', (slug) => {
    const headings = sectionTitles(slug);
    expect(headings.length, `no MDX/headings found for ${slug}`).toBeGreaterThan(0);

    const orphans = QUESTIONS[slug].map((q) => q.src).filter((src) => !headings.includes(src));

    expect(orphans, `unmatched question.src in ${slug}: ${orphans.join(' | ')}`).toEqual([]);
  });
});
