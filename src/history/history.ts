import { STORAGE } from '@/site/storage';

/** One answered question in a quiz run. */
export interface AttemptAnswer {
  /** Question id. */
  id: string;
  /** Option id that was picked, or null when the clock ran out. */
  pick: string | null;
  ok: boolean;
  /** Option ids in the order they were shown (options are shuffled per run). */
  order: string[];
}

/** One quiz run, saved after every answer so an unfinished quiz still counts. */
export interface Attempt {
  id: string;
  /** When the run started (ms since the epoch). */
  at: number;
  /** Score key of the set ('all', 'simulacro', 'custom' or a chapter slug). */
  set: string;
  name: string;
  timerMode: 'off' | 'count' | 'race';
  /** Question ids in quiz order, answered or not. */
  questions: string[];
  answers: AttemptAnswer[];
  /** Seconds on the clock (0 when the run had no timer). */
  elapsed: number;
  done: boolean;
}

export interface History {
  /** Oldest first. */
  attempts: Attempt[];
}

/** Older runs are dropped past this many, keeping storage small. */
export const HISTORY_LIMIT = 100;

/** Fired on `window` whenever the history changes. */
export const HISTORY_EVENT = 'cr:history';

const empty = (): History => ({ attempts: [] });

export function loadHistory(): History {
  try {
    const raw = localStorage.getItem(STORAGE.history);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<History>;
      if (Array.isArray(parsed.attempts)) return { attempts: parsed.attempts };
    }
  } catch {
    /* ignore */
  }
  return empty();
}

export function saveHistory(h: History): void {
  const trimmed = { attempts: h.attempts.slice(-HISTORY_LIMIT) };
  try {
    localStorage.setItem(STORAGE.history, JSON.stringify(trimmed));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(HISTORY_EVENT, { detail: trimmed }));
}

export function onHistory(cb: (h: History) => void): () => void {
  const handler = (e: Event) => cb((e as CustomEvent<History>).detail);
  const storageHandler = (e: StorageEvent) => {
    if (e.key === STORAGE.history) cb(loadHistory());
  };
  window.addEventListener(HISTORY_EVENT, handler);
  window.addEventListener('storage', storageHandler);
  return () => {
    window.removeEventListener(HISTORY_EVENT, handler);
    window.removeEventListener('storage', storageHandler);
  };
}

/** Save a run, replacing an earlier save of the same run. Runs with no answer
 * are not kept. */
export function recordAttempt(attempt: Attempt): void {
  if (!attempt.answers.length) return;
  const h = loadHistory();
  const i = h.attempts.findIndex((a) => a.id === attempt.id);
  if (i >= 0) h.attempts[i] = attempt;
  else h.attempts.push(attempt);
  saveHistory(h);
}

export function getAttempt(id: string): Attempt | undefined {
  return loadHistory().attempts.find((a) => a.id === id);
}

export function deleteAttempt(id: string): void {
  const h = loadHistory();
  saveHistory({ attempts: h.attempts.filter((a) => a.id !== id) });
}

export function clearHistory(): void {
  saveHistory(empty());
}

export function newAttemptId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function attemptScore(a: Attempt): { correct: number; answered: number; total: number } {
  return {
    correct: a.answers.filter((x) => x.ok).length,
    answered: a.answers.length,
    total: a.questions.length,
  };
}

/** What the history knows about one question. */
export interface QuestionStat {
  /** Times answered. */
  n: number;
  /** Times answered wrong (or timed out). */
  wrong: number;
  /** Whether the most recent answer was right. */
  ok: boolean;
}

/** Per-question stats over every saved run, oldest to newest. */
export function questionStats(h: History): Record<string, QuestionStat> {
  const stats: Record<string, QuestionStat> = {};
  for (const attempt of h.attempts) {
    for (const a of attempt.answers) {
      const s = (stats[a.id] ??= { n: 0, wrong: 0, ok: false });
      s.n += 1;
      if (!a.ok) s.wrong += 1;
      s.ok = a.ok;
    }
  }
  return stats;
}

/** Which questions a practice takes, by what the history knows of them. */
export type HistoryFilter = 'all' | 'new' | 'failed' | 'pending';

export const HISTORY_FILTERS: HistoryFilter[] = ['all', 'new', 'failed', 'pending'];

export function isHistoryFilter(v: string | null): v is HistoryFilter {
  return !!v && (HISTORY_FILTERS as string[]).includes(v);
}

/**
 * - `new`: never answered.
 * - `failed`: answered, and wrong the last time.
 * - `pending`: never answered, or wrong the last time (everything not yet got right).
 */
export function matchesFilter(
  id: string,
  stats: Record<string, QuestionStat>,
  filter: HistoryFilter,
): boolean {
  const s = stats[id];
  switch (filter) {
    case 'new':
      return !s;
    case 'failed':
      return !!s && !s.ok;
    case 'pending':
      return !s || !s.ok;
    default:
      return true;
  }
}
