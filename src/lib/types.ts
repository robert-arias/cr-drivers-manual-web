/** Difficulty of a practice question: 1 = Fácil, 2 = Media, 3 = Difícil. */
export type Difficulty = 1 | 2 | 3;

/** A single practice/quiz question. */
export interface Question {
  /** The question prompt. */
  q: string;
  /** Answer options (typically 4). */
  options: string[];
  /** Zero-based index of the correct option. */
  answer: number;
  /** Explanation shown after answering. */
  why: string;
  /**
   * Title of the section this question comes from. Must match a section
   * heading in the chapter MDX so "Fuente" can link back to it.
   */
  src: string;
  /** Difficulty. Defaults to 2 (Media) when omitted. */
  d?: Difficulty;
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
