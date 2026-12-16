import { describe, it, expect } from 'vitest';
import {
  setName,
  questionsForSet,
  buildPool,
  shuffle,
  chapterForSrc,
  sourceInfo,
  clock,
} from './quiz';
import type { StudyManifest, ManifestChapter } from '@/study/manifest';
import type { Question } from '@/study/types';

const q = (src: string, d?: 1 | 2 | 3): Question => ({
  id: `q-${src}`,
  chapter: '01-intro',
  q: `Q ${src}`,
  options: [
    { id: 'a', text: 'a' },
    { id: 'b', text: 'b' },
  ],
  answer: 'a',
  why: 'because',
  src,
  d,
});

const ch1: ManifestChapter = {
  slug: '01-intro',
  num: '01',
  title: 'Intro',
  sections: ['Alpha', 'Beta'],
  questions: [q('Alpha', 1), q('Beta', 3)],
};
const ch2: ManifestChapter = {
  slug: '02-next',
  num: '02',
  title: 'Next',
  sections: ['Gamma'],
  questions: [q('Gamma', 2)],
};
const manifest: StudyManifest = { chapters: [ch1, ch2], law: 'Ley 9078' };

describe('setName', () => {
  it('labels the built-in sets', () => {
    expect(setName('all', manifest)).toBe('Examen completo');
    expect(setName('custom', manifest)).toBe('Práctica personalizada');
    expect(setName('custom', manifest, 'Mi set')).toBe('Mi set');
  });
  it('labels a chapter set by number and title', () => {
    expect(setName('01-intro', manifest)).toBe('Capítulo 01 · Intro');
  });
  it('falls back for an unknown set', () => {
    expect(setName('nope', manifest)).toBe('Práctica');
  });
});

describe('questionsForSet', () => {
  it('flattens every chapter for "all"', () => {
    expect(questionsForSet('all', manifest)).toHaveLength(3);
  });
  it('returns a single chapter for a slug', () => {
    expect(questionsForSet('02-next', manifest).map((x) => x.src)).toEqual(['Gamma']);
  });
  it('returns empty for an unknown slug', () => {
    expect(questionsForSet('nope', manifest)).toEqual([]);
  });
});

describe('buildPool', () => {
  it('filters by chapter and difficulty', () => {
    const pool = buildPool([ch1, ch2], ['01-intro'], [1]);
    expect(pool.map((x) => x.src)).toEqual(['Alpha']);
  });
  it('defaults missing difficulty to 2 (Media)', () => {
    const noDiff = { ...q('Delta'), d: undefined };
    const ch: ManifestChapter = { ...ch1, questions: [noDiff] };
    expect(buildPool([ch], ['01-intro'], [2])).toHaveLength(1);
    expect(buildPool([ch], ['01-intro'], [1, 3])).toHaveLength(0);
  });
});

describe('shuffle', () => {
  it('returns a new array with the same members', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle(input);
    expect(out).not.toBe(input);
    expect(input).toEqual([1, 2, 3, 4, 5]); // input untouched
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('chapterForSrc / sourceInfo', () => {
  it('resolves the owning chapter from a section title', () => {
    expect(chapterForSrc('Beta', manifest)?.slug).toBe('01-intro');
    expect(chapterForSrc('Gamma', manifest)?.slug).toBe('02-next');
    expect(chapterForSrc('Missing', manifest)).toBeUndefined();
  });
  it('builds a labelled deep link, encoding the section', () => {
    const info = sourceInfo('Alpha', manifest);
    expect(info.label).toBe('Capítulo 01 · Alpha');
    expect(info.href).toBe('/capitulos/01-intro?sec=Alpha&from=quiz');
  });
  it('degrades to a plain label with no href when unresolved', () => {
    expect(sourceInfo('Missing', manifest)).toEqual({ label: 'Missing', href: null });
  });
});

describe('clock', () => {
  it('formats seconds as m:ss', () => {
    expect(clock(0)).toBe('0:00');
    expect(clock(9)).toBe('0:09');
    expect(clock(75)).toBe('1:15');
    expect(clock(600)).toBe('10:00');
  });
});
