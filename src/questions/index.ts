import type { Question } from '@/lib/types';
import c01 from './01-que-es-conducir';
import c02 from './02-sistema-vial-usuarios';
import c03 from './03-senales-verticales';

/**
 * Practice questions keyed by chapter slug (the MDX file name). To add
 * questions for a new chapter, create `./<slug>.ts` exporting a Question[] and
 * register it here.
 */
export const QUESTIONS: Record<string, Question[]> = {
  '01-que-es-conducir': c01,
  '02-sistema-vial-usuarios': c02,
  '03-senales-verticales': c03,
};

/** Questions for a chapter slug (empty array if none registered). */
export function questionsFor(slug: string): Question[] {
  return QUESTIONS[slug] ?? [];
}
