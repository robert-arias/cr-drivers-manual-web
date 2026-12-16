// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import {
  loadProgress,
  saveProgress,
  seenCount,
  isSectionSeen,
  isChapterRead,
  chaptersRead,
  markSeen,
  setSectionSeen,
  setChapterRead,
  setScore,
  type Progress,
} from './progress';
import { STORAGE } from '@/site/storage';

beforeEach(() => localStorage.clear());

const chapters = [
  { slug: 'a', sectionCount: 2 },
  { slug: 'b', sectionCount: 3 },
];

describe('load/save round-trip', () => {
  it('returns an empty shape with no stored data', () => {
    const p = loadProgress();
    expect(p).toEqual({ seen: {}, scores: {} });
  });
  it('persists and reloads progress', () => {
    const p: Progress = { seen: { a: { 0: true } }, scores: { all: { correct: 1, total: 2 } } };
    saveProgress(p);
    expect(loadProgress()).toEqual(p);
  });
  it('survives corrupt storage', () => {
    localStorage.setItem(STORAGE.progress, '{not json');
    expect(loadProgress()).toEqual({ seen: {}, scores: {} });
  });
});

describe('seenCount / isSectionSeen', () => {
  it('counts distinct seen sections', () => {
    markSeen('a', 0);
    markSeen('a', 1);
    markSeen('a', 1); // idempotent
    expect(seenCount(loadProgress(), 'a', 3)).toBe(2);
    expect(isSectionSeen(loadProgress(), 'a', 0)).toBe(true);
    expect(isSectionSeen(loadProgress(), 'a', 5)).toBe(false);
  });

  it('ignores marks for sections the chapter no longer has', () => {
    for (const i of [0, 3, 7]) markSeen('c', i);
    expect(seenCount(loadProgress(), 'c', 7)).toBe(2);
    expect(isChapterRead(loadProgress(), 'c', 2)).toBe(false);
  });
});

describe('isChapterRead / chaptersRead', () => {
  it('treats a chapter as read only when all sections are seen', () => {
    markSeen('a', 0);
    expect(isChapterRead(loadProgress(), 'a', 2)).toBe(false);
    markSeen('a', 1);
    expect(isChapterRead(loadProgress(), 'a', 2)).toBe(true);
  });
  it('never counts a zero-section chapter as read', () => {
    expect(isChapterRead(loadProgress(), 'empty', 0)).toBe(false);
  });
  it('counts how many chapters are fully read', () => {
    setChapterRead('a', 2, true);
    expect(chaptersRead(loadProgress(), chapters)).toBe(1);
    setChapterRead('b', 3, true);
    expect(chaptersRead(loadProgress(), chapters)).toBe(2);
  });
});

describe('setSectionSeen / setChapterRead', () => {
  it('toggles a single section on and off', () => {
    setSectionSeen('a', 0, true);
    expect(isSectionSeen(loadProgress(), 'a', 0)).toBe(true);
    setSectionSeen('a', 0, false);
    expect(isSectionSeen(loadProgress(), 'a', 0)).toBe(false);
  });
  it('marks or clears an entire chapter', () => {
    setChapterRead('b', 3, true);
    expect(seenCount(loadProgress(), 'b', 3)).toBe(3);
    setChapterRead('b', 3, false);
    expect(seenCount(loadProgress(), 'b', 3)).toBe(0);
  });
});

describe('setScore', () => {
  it('stores a score under its set key', () => {
    setScore('all', { correct: 8, total: 10 });
    expect(loadProgress().scores.all).toEqual({ correct: 8, total: 10 });
  });
});
