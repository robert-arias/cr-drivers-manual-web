import { getCollection, render, type CollectionEntry } from 'astro:content';
import { questionsFor } from '@/questions';
import type { Question } from './types';
import { SITE } from '@/site/site';

export type ChapterEntry = CollectionEntry<'chapters'>;

export interface SectionMeta {
  /** Heading text (matches a question's `src`). */
  title: string;
  /** DOM id of the section block, for deep links. */
  id: string;
  /** Word count of the section's prose: sizes its segment in the reading track. */
  words: number;
}

/** Count words per `## H2` section in a chapter's raw MDX body (tags stripped). */
function sectionWordCounts(body: string): number[] {
  const parts = body.split(/^## .*$/m).slice(1);
  return parts.map((part) => {
    const text = part
      .replace(/<[^>]+>/g, ' ')
      .replace(/[#*_>`[\]()]/g, ' ')
      .trim();
    return text ? text.split(/\s+/).length : 0;
  });
}

/** All published chapters, ordered by their `order` field. */
export async function getChapters(): Promise<ChapterEntry[]> {
  const all = await getCollection('chapters', ({ data }) => !data.draft);
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** Section titles/ids for a chapter, derived from its `## H2` headings. */
export async function getSections(entry: ChapterEntry): Promise<SectionMeta[]> {
  const { headings } = await render(entry);
  const words = sectionWordCounts(entry.body ?? '');
  return headings
    .filter((h) => h.depth === 2)
    .map((h, i) => ({ title: h.text, id: `sec-${h.slug}`, words: words[i] ?? 0 }));
}

/** Compact chapter metadata used by home/index/reader islands. */
export interface ChapterNav {
  slug: string;
  num: string;
  title: string;
  blurb: string;
  order: number;
  sectionCount: number;
  questionCount: number;
}

/** Build the lightweight chapter list used to compute progress in the UI. */
export async function getChapterNav(): Promise<ChapterNav[]> {
  const chapters = await getChapters();
  const nav: ChapterNav[] = [];
  for (const entry of chapters) {
    const sections = await getSections(entry);
    nav.push({
      slug: entry.id,
      num: entry.data.num,
      title: entry.data.title,
      blurb: entry.data.blurb,
      order: entry.data.order,
      sectionCount: sections.length,
      questionCount: (await questionsFor(entry.id)).length,
    });
  }
  return nav;
}

/** A chapter as consumed by the client-side quiz/practice engine. */
export interface ManifestChapter {
  slug: string;
  num: string;
  title: string;
  /** Section titles in order — used to resolve a question's `src`. */
  sections: string[];
  questions: Question[];
}

export interface StudyManifest {
  chapters: ManifestChapter[];
  law: string;
}

/**
 * Build the data bundle the quiz/practice islands need. Passed as a prop to the
 * QuizApp/PracticeBuilder islands so the client engine works without a network
 * call.
 */
export async function buildManifest(): Promise<StudyManifest> {
  const chapters = await getChapters();
  const manifestChapters: ManifestChapter[] = [];
  for (const entry of chapters) {
    const sections = await getSections(entry);
    manifestChapters.push({
      slug: entry.id,
      num: entry.data.num,
      title: entry.data.title,
      sections: sections.map((s) => s.title),
      questions: await questionsFor(entry.id),
    });
  }
  return { chapters: manifestChapters, law: SITE.law };
}
