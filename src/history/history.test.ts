// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  HISTORY_EVENT,
  HISTORY_LIMIT,
  attemptScore,
  clearHistory,
  deleteAttempt,
  getAttempt,
  loadHistory,
  matchesFilter,
  questionStats,
  recordAttempt,
  type Attempt,
  type AttemptAnswer,
} from './history';
import { STORAGE } from '@/site/storage';

beforeEach(() => localStorage.clear());

const ans = (id: string, ok: boolean, pick: string | null = ok ? 'a' : 'b'): AttemptAnswer => ({
  id,
  pick,
  ok,
  order: ['b', 'a'],
});

const attempt = (id: string, answers: AttemptAnswer[], extra: Partial<Attempt> = {}): Attempt => ({
  id,
  at: 1_700_000_000_000,
  set: 'all',
  name: 'Examen completo',
  timerMode: 'off',
  questions: ['q1', 'q2', 'q3'],
  answers,
  elapsed: 0,
  done: false,
  ...extra,
});

describe('loadHistory', () => {
  it('is empty with nothing stored or with junk stored', () => {
    expect(loadHistory()).toEqual({ attempts: [] });
    localStorage.setItem(STORAGE.history, '{not json');
    expect(loadHistory()).toEqual({ attempts: [] });
    localStorage.setItem(STORAGE.history, '{"attempts":5}');
    expect(loadHistory()).toEqual({ attempts: [] });
  });
});

describe('recordAttempt', () => {
  it('skips a run with no answers', () => {
    recordAttempt(attempt('r1', []));
    expect(loadHistory().attempts).toHaveLength(0);
  });
  it('saves a run and replaces it on later saves of the same run', () => {
    recordAttempt(attempt('r1', [ans('q1', true)]));
    recordAttempt(attempt('r1', [ans('q1', true), ans('q2', false)], { done: true }));
    const { attempts } = loadHistory();
    expect(attempts).toHaveLength(1);
    expect(attempts[0].answers).toHaveLength(2);
    expect(attempts[0].done).toBe(true);
    expect(getAttempt('r1')?.id).toBe('r1');
  });
  it('keeps only the newest runs past the limit', () => {
    for (let i = 0; i < HISTORY_LIMIT + 3; i++) recordAttempt(attempt(`r${i}`, [ans('q1', true)]));
    const { attempts } = loadHistory();
    expect(attempts).toHaveLength(HISTORY_LIMIT);
    expect(attempts[0].id).toBe('r3');
    expect(attempts.at(-1)?.id).toBe(`r${HISTORY_LIMIT + 2}`);
  });
  it('announces the change', () => {
    const spy = vi.fn();
    window.addEventListener(HISTORY_EVENT, spy);
    recordAttempt(attempt('r1', [ans('q1', true)]));
    window.removeEventListener(HISTORY_EVENT, spy);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe('deleteAttempt / clearHistory', () => {
  it('removes one run, or all of them', () => {
    recordAttempt(attempt('r1', [ans('q1', true)]));
    recordAttempt(attempt('r2', [ans('q1', true)]));
    deleteAttempt('r1');
    expect(loadHistory().attempts.map((a) => a.id)).toEqual(['r2']);
    clearHistory();
    expect(loadHistory().attempts).toEqual([]);
  });
});

describe('attemptScore', () => {
  it('counts right, answered and total', () => {
    expect(attemptScore(attempt('r', [ans('q1', true), ans('q2', false)]))).toEqual({
      correct: 1,
      answered: 2,
      total: 3,
    });
  });
});

describe('questionStats / matchesFilter', () => {
  const history = {
    attempts: [
      attempt('old', [ans('q1', false), ans('q2', true)]),
      attempt('new', [ans('q1', true), ans('q2', false, null)]),
    ],
  };
  const stats = questionStats(history);

  it('counts answers and keeps the latest result', () => {
    expect(stats.q1).toEqual({ n: 2, wrong: 1, ok: true });
    expect(stats.q2).toEqual({ n: 2, wrong: 1, ok: false });
    expect(stats.q3).toBeUndefined();
  });
  it('filters new, failed and not-yet-right questions', () => {
    const pick = (f: Parameters<typeof matchesFilter>[2]) =>
      ['q1', 'q2', 'q3'].filter((id) => matchesFilter(id, stats, f));
    expect(pick('all')).toEqual(['q1', 'q2', 'q3']);
    expect(pick('new')).toEqual(['q3']);
    expect(pick('failed')).toEqual(['q2']);
    expect(pick('pending')).toEqual(['q2', 'q3']);
  });
});
