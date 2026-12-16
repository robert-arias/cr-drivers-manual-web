import type { Question } from '@/study/types';
import type { ManifestChapter, StudyManifest } from '@/study/manifest';
import { withBase } from '@/site/url';

export const DIFFICULTY_LABELS: Record<number, string> = {
  1: 'Fácil',
  2: 'Media',
  3: 'Difícil',
};

/** sessionStorage keys for handing a configured session to the quiz page. */
export const QUIZ_CONFIG_KEY = 'cr:quiz-config';

/** A ready-to-run quiz session. */
export interface QuizConfig {
  /** 'all' | 'custom' | a chapter slug. Used as the score key too. */
  set: string;
  name: string;
  questions: Question[];
  timerMode: 'off' | 'count' | 'race';
}

/** Human label for a score/set key. */
export function setName(set: string, manifest: StudyManifest, customName?: string): string {
  if (set === 'all') return 'Examen completo';
  if (set === 'simulacro') return 'Simulacro de examen';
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

/** How many questions a practice can be: these, or all of them. */
export const COUNT_CHOICES = [10, 20, 40] as const;

/** The fixed counts worth offering for a pool of `available` questions (the
 * "all" choice covers any count that would take the whole pool anyway). */
export function countChoices(available: number): number[] {
  return COUNT_CHOICES.filter((c) => c < available);
}

/** A positive whole number from the `n` URL parameter, else undefined. */
export function parseCount(raw: string | null): number | undefined {
  if (!raw || !/^\d+$/.test(raw)) return undefined;
  const n = parseInt(raw, 10);
  return n > 0 ? n : undefined;
}

/**
 * A direct set from the URL (`?set=all|<slug>&n=20`). Mixed sets are shuffled;
 * a whole chapter keeps its reading order. With `n` below the set's size it
 * draws `n` at random, and a sampled "all" is scored apart as "simulacro".
 */
export function directSet(
  set: string,
  n: number | undefined,
  manifest: StudyManifest,
): QuizConfig | null {
  const questions = questionsForSet(set, manifest);
  if (!questions.length) return null;
  const take = n && n < questions.length ? n : undefined;
  const key = set === 'all' && take ? 'simulacro' : set;
  const ordered = set === 'all' || take ? shuffle(questions) : questions;
  return {
    set: key,
    name: setName(key, manifest),
    questions: take ? ordered.slice(0, take) : ordered,
    timerMode: 'off',
  };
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

/** The questions with each one's options in a new random order. Grading goes
 * by option id, so the order is free; keys 1–4 follow the shown order. */
export function shuffleOptions(questions: Question[]): Question[] {
  return questions.map((q) => ({ ...q, options: shuffle(q.options) }));
}

/** Every question in the manifest, by id. */
export function questionIndex(manifest: StudyManifest): Map<string, Question> {
  return new Map(manifest.chapters.flatMap((c) => c.questions.map((q) => [q.id, q] as const)));
}

/** The questions for these ids, in order, skipping any no longer in the bank. */
export function questionsByIds(ids: string[], manifest: StudyManifest): Question[] {
  const index = questionIndex(manifest);
  return ids.flatMap((id) => {
    const q = index.get(id);
    return q ? [q] : [];
  });
}

/** Name of a practice of the questions failed in `name` (never nested). */
export function failedSetName(name: string): string {
  return `Falladas · ${name.replace(/^Falladas · /, '')}`;
}

/** Hand a session to the quiz page and go there. */
export function startQuiz(config: QuizConfig): void {
  sessionStorage.setItem(QUIZ_CONFIG_KEY, JSON.stringify(config));
  location.assign(withBase('/practica/examen'));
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
    href: withBase(`/capitulos/${ch.slug}?sec=${encodeURIComponent(src)}`),
  };
}

export function clock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

/** Columns for `n` marks wrapped into balanced rows of at most `max`. */
export function balancedCols(n: number, max: number): number {
  if (n <= max) return Math.max(1, n);
  return Math.ceil(n / Math.ceil(n / max));
}

/**
 * The block of the question track that holds question `index`: a long quiz
 * is shown in equal blocks of at most `max`, so the track never overflows.
 */
export function trackBlock(total: number, index: number, max = 20) {
  const size = balancedCols(total, max);
  const from = Math.floor(index / size) * size;
  return { from, size, count: Math.min(size, total - from) };
}
