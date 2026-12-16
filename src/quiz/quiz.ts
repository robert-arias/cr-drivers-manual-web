import type { Question } from '@/study/types';
import type { ManifestChapter, StudyManifest } from '@/study/manifest';

export const DIFFICULTY_LABELS: Record<number, string> = {
  1: 'Fácil',
  2: 'Media',
  3: 'Difícil',
};

/** sessionStorage keys for handing a configured session to the quiz page. */
export const QUIZ_CONFIG_KEY = 'cr:quiz-config';
export const QUIZ_RESUME_KEY = 'cr:quiz-resume';

/** Timer mode for a practice session. */
export type TimerMode = 'off' | 'count' | 'race';

/** A ready-to-run quiz session. */
export interface QuizConfig {
  /** 'all' | 'custom' | a chapter slug. Used as the score key too. */
  set: string;
  name: string;
  questions: Question[];
  timerMode: 'off' | 'count' | 'race';
}

/** In-progress state saved before jumping to a source, restored on return. */
export interface QuizResume {
  config: QuizConfig;
  qIndex: number;
  picked: number | null;
  answers: Answer[];
  elapsed: number;
}

export interface Answer {
  q: string;
  ok: boolean;
  correct: string;
  src: string;
  timedOut?: boolean;
}

/** Human label for a score/set key. */
export function setName(set: string, manifest: StudyManifest, customName?: string): string {
  if (set === 'all') return 'Examen completo';
  if (set === 'custom') return customName ?? 'Práctica personalizada';
  const ch = manifest.chapters.find((c) => c.slug === set);
  return ch ? `Capítulo ${ch.num} · ${ch.title}` : 'Práctica';
}

/** Resolve the questions for a direct set ('all' or a chapter slug). */
export function questionsForSet(set: string, manifest: StudyManifest): Question[] {
  if (set === 'all') return manifest.chapters.flatMap((c) => c.questions);
  const ch = manifest.chapters.find((c) => c.slug === set);
  return ch ? ch.questions : [];
}

/** Filter the whole pool by chapters + difficulties (practice builder). */
export function buildPool(
  chapters: ManifestChapter[],
  chapterSlugs: string[],
  diffs: number[],
): Question[] {
  return chapters
    .filter((c) => chapterSlugs.includes(c.slug))
    .flatMap((c) => c.questions.filter((q) => diffs.includes(q.d ?? 2)));
}

/** The correct option's display text (empty string if it can't be resolved). */
export function correctText(q: Question): string {
  return q.options.find((o) => o.id === q.answer)?.text ?? '';
}

/** Fisher–Yates shuffle (returns a new array). */
export function shuffle<T>(items: T[]): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Which chapter does a question's `src` (section title) belong to? */
export function chapterForSrc(src: string, manifest: StudyManifest): ManifestChapter | undefined {
  return manifest.chapters.find((c) => c.sections.includes(src));
}

/** "Capítulo NN · Section title" label + deep link for a question source. */
export function sourceInfo(src: string, manifest: StudyManifest) {
  const ch = chapterForSrc(src, manifest);
  if (!ch) return { label: src, href: null as string | null };
  return {
    label: `Capítulo ${ch.num} · ${src}`,
    href: `/capitulos/${ch.slug}?sec=${encodeURIComponent(src)}&from=quiz`,
  };
}

export function clock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}
