/** Difficulty of a practice question: 1 = Fácil, 2 = Media, 3 = Difícil. */
export type Difficulty = 1 | 2 | 3;

/** One selectable answer. `id` is stable and travels with the option, so the
 * display order can be shuffled without affecting grading. */
export interface QuizOption {
  id: string;
  text: string;
}

/** A single practice/quiz question. Mirrors the `questions` content collection
 * (see src/content.config.ts) — the FE loads these via src/questions/index.ts. */
export interface Question {
  /** Globally-unique, stable id (e.g. "01-03"). */
  id: string;
  /** Chapter slug this question belongs to. */
  chapter: string;
  /** The question prompt. */
  q: string;
  /** Answer options (typically 4). */
  options: QuizOption[];
  /** Option id of the correct answer. */
  answer: string;
  /** Explanation shown after answering. */
  why: string;
  /**
   * Title of the section this question comes from. Must match a section
   * heading in the chapter MDX so "Fuente" can link back to it.
   */
  src: string;
  /** Difficulty. Defaults to 2 (Media) when omitted. */
  d?: Difficulty;
  /** Optional analytics facets (empty for now). */
  tags?: string[];
}

/** A chapter that has not been published yet (shown greyed-out in the index). */
export interface UpcomingChapter {
  num: string;
  title: string;
  blurb: string;
}

/** One FAQ entry on the "Acerca de" page. `a` is a list of paragraphs. */
export interface Faq {
  q: string;
  a: string[];
}

/** Timer mode for a practice session. */
export type TimerMode = 'off' | 'count' | 'race';
