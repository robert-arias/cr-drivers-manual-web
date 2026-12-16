import { questionsFor } from './questions';
import { getChapters, getSections } from './chapters';
import type { Question } from './types';
import { SITE } from '@/site/site';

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
