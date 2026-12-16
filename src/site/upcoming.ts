/** A chapter that has not been published yet (shown greyed-out in the index). */
export interface UpcomingChapter {
  num: string;
  title: string;
  blurb: string;
}

/** Chapters that are announced but not yet written (greyed-out in the index). */
export const UPCOMING: UpcomingChapter[] = [];
