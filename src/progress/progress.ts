import { STORAGE } from '@/site/storage';

export interface Score {
  correct: number;
  total: number;
}

export interface Progress {
  /** seen[chapterSlug][sectionIndex] = true once a section has been opened. */
  seen: Record<string, Record<number, boolean>>;
  /** scores[quizKey] = last result for that practice set. */
  scores: Record<string, Score>;
}

const EMPTY: Progress = { seen: {}, scores: {} };

/** Fired on `window` whenever progress changes, so any island can refresh. */
export const PROGRESS_EVENT = 'cr:progress';

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE.progress);
    if (raw) return { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return structuredClone(EMPTY);
}

export function saveProgress(p: Progress): void {
  try {
    localStorage.setItem(STORAGE.progress, JSON.stringify(p));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: p }));
}

export function onProgress(cb: (p: Progress) => void): () => void {
  const handler = (e: Event) => cb((e as CustomEvent<Progress>).detail);
  window.addEventListener(PROGRESS_EVENT, handler);
  // storage event: reflect changes made in another tab
  const storageHandler = (e: StorageEvent) => {
    if (e.key === STORAGE.progress) cb(loadProgress());
  };
  window.addEventListener('storage', storageHandler);
  return () => {
    window.removeEventListener(PROGRESS_EVENT, handler);
    window.removeEventListener('storage', storageHandler);
  };
}

/**
 * How many of a chapter's sections have been seen. Only indexes the chapter
 * still has count: marks left over from sections that no longer exist (the
 * chapter was re-imported with fewer) would otherwise read "8 de 7".
 */
export function seenCount(p: Progress, slug: string, sectionCount: number): number {
  return countSeen(p.seen[slug], sectionCount);
}

/** Seen marks among indexes 0…sectionCount-1. */
export function countSeen(m: Record<number, boolean> | undefined, sectionCount: number): number {
  if (!m) return 0;
  let n = 0;
  for (let i = 0; i < sectionCount; i++) if (m[i]) n++;
  return n;
}

/** Whether every section of a chapter has been seen (a chapter counts as read). */
export function isChapterRead(p: Progress, slug: string, sectionCount: number): boolean {
  return sectionCount > 0 && seenCount(p, slug, sectionCount) >= sectionCount;
}

/** How many of the given chapters are fully read. */
export function chaptersRead(
  p: Progress,
  chapters: ReadonlyArray<{ slug: string; sectionCount: number }>,
): number {
  return chapters.filter((c) => isChapterRead(p, c.slug, c.sectionCount)).length;
}

export function isSectionSeen(p: Progress, slug: string, i: number): boolean {
  return !!p.seen[slug]?.[i];
}

export function markSeen(slug: string, i: number): Progress {
  const p = loadProgress();
  p.seen[slug] = p.seen[slug] || {};
  if (p.seen[slug][i]) return p;
  p.seen[slug][i] = true;
  saveProgress(p);
  return p;
}

export function setSectionSeen(slug: string, i: number, seen: boolean): Progress {
  const p = loadProgress();
  p.seen[slug] = p.seen[slug] || {};
  if (seen) p.seen[slug][i] = true;
  else delete p.seen[slug][i];
  saveProgress(p);
  return p;
}

/** Mark every section of a chapter seen (or clear them all). */
export function setChapterRead(slug: string, sectionCount: number, read: boolean): Progress {
  const p = loadProgress();
  p.seen[slug] = {};
  if (read) for (let i = 0; i < sectionCount; i++) p.seen[slug][i] = true;
  saveProgress(p);
  return p;
}

export function setScore(key: string, score: Score): Progress {
  const p = loadProgress();
  // Re-insert so key order stays "oldest → newest" (the menu and the recent
  // list read the last keys as the latest results).
  delete p.scores[key];
  p.scores[key] = score;
  saveProgress(p);
  return p;
}
