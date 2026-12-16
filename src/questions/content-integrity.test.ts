import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Guards the by-convention coupling between practice questions and prose that
 * the collection schema itself can't express (it validates one entry at a time,
 * so it can't cross-reference the chapter MDX):
 *
 *  - every `question.src` must string-match a `## H2` heading in that chapter's
 *    MDX, so the "Fuente" deep link resolves;
 *  - every question's `chapter` must match the file it lives in.
 *
 * The per-question invariants (unique option ids, answer resolves to an option)
 * live in the zod schema in src/content.config.ts and fail the build directly.
 */

const questionsDir = fileURLToPath(new URL('../content/questions', import.meta.url));
const chaptersDir = fileURLToPath(new URL('../content/chapters', import.meta.url));

interface Q {
  id: string;
  src: string;
}
interface ChapterFile {
  chapter: string;
  questions: Q[];
}

/**
 * Files by name (`<slug>.ext` → path), searched recursively: the manual's
 * chapters and questions are generated into a `manual/` subfolder.
 */
function filesIn(dir: string, ext: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const rel of readdirSync(dir, { recursive: true }) as string[]) {
    if (rel.endsWith(ext)) found.set(rel.replace(/^.*\//, ''), `${dir}/${rel}`);
  }
  return found;
}
const questionFiles = filesIn(questionsDir, '.json');
const chapterFiles = filesIn(chaptersDir, '.mdx');

/** Load one chapter's question file `{ chapter, questions[] }`. */
function loadFile(file: string): ChapterFile {
  return JSON.parse(readFileSync(questionFiles.get(file)!, 'utf8')) as ChapterFile;
}

/** Raw `## ` headings (not `###`), trimmed — mirrors the section titles. */
function sectionTitles(slug: string): string[] {
  const file = chapterFiles.get(`${slug}.mdx`);
  if (!file || !existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((line) => /^##(?!#)\s+(.+?)\s*$/.exec(line)?.[1])
    .filter((t): t is string => Boolean(t));
}

const files = [...questionFiles.keys()];

describe('question ↔ chapter-heading coupling', () => {
  it('ships at least one question file', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s: chapter field matches the file name', (file) => {
    const slug = file.replace(/\.json$/, '');
    expect(loadFile(file).chapter).toBe(slug);
  });

  it.each(files)('%s: every question.src matches a section heading', (file) => {
    const slug = file.replace(/\.json$/, '');
    const headings = sectionTitles(slug);
    expect(headings.length, `no MDX/headings found for ${slug}`).toBeGreaterThan(0);

    const orphans = loadFile(file)
      .questions.filter((q) => !headings.includes(q.src))
      .map((q) => `${q.id}: ${q.src}`);

    expect(orphans, `unmatched question.src in ${slug}`).toEqual([]);
  });
});
