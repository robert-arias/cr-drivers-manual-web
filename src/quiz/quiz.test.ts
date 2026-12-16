import { describe, it, expect } from 'vitest';
import {
  setName,
  questionsForSet,
  buildPool,
  shuffle,
  chapterForSrc,
  sourceInfo,
  clock,
  balancedCols,
  countChoices,
  parseCount,
  directSet,
  trackBlock,
  shuffleOptions,
  questionsByIds,
  failedSetName,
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
    expect(setName('simulacro', manifest)).toBe('Simulacro de examen');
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
    expect(info.href).toBe('/capitulos/01-intro?sec=Alpha');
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

describe('balancedCols', () => {
  it('keeps short tracks on one row', () => {
    expect(balancedCols(8, 12)).toBe(8);
    expect(balancedCols(12, 12)).toBe(12);
  });
  it('balances the rows of long tracks', () => {
    expect(balancedCols(15, 12)).toBe(8);
    expect(balancedCols(21, 12)).toBe(11);
    expect(balancedCols(34, 12)).toBe(12);
  });
});

describe('trackBlock', () => {
  it('shows a short quiz whole', () => {
    expect(trackBlock(10, 7)).toEqual({ from: 0, size: 10, count: 10 });
  });
  it('splits a long quiz into equal blocks', () => {
    expect(trackBlock(30, 0)).toEqual({ from: 0, size: 15, count: 15 });
    expect(trackBlock(30, 15)).toEqual({ from: 15, size: 15, count: 15 });
    expect(trackBlock(59, 58)).toEqual({ from: 40, size: 20, count: 19 });
    expect(trackBlock(300, 46)).toEqual({ from: 40, size: 20, count: 20 });
  });
});

describe('countChoices / parseCount', () => {
  it('offers only counts smaller than the pool', () => {
    expect(countChoices(290)).toEqual([10, 20, 40]);
    expect(countChoices(20)).toEqual([10]);
    expect(countChoices(8)).toEqual([]);
  });
  it('reads a positive whole number or nothing', () => {
    expect(parseCount('20')).toBe(20);
    expect(parseCount('0')).toBeUndefined();
    expect(parseCount('-3')).toBeUndefined();
    expect(parseCount('2x')).toBeUndefined();
    expect(parseCount(null)).toBeUndefined();
  });
});

describe('directSet', () => {
  it('draws n mixed questions as a simulacro', () => {
    const c = directSet('all', 2, manifest);
    expect(c?.set).toBe('simulacro');
    expect(c?.name).toBe('Simulacro de examen');
    expect(c?.questions).toHaveLength(2);
  });
  it('keeps the whole set, and its key, when n covers it', () => {
    expect(directSet('all', 99, manifest)?.set).toBe('all');
    expect(directSet('all', undefined, manifest)?.questions).toHaveLength(3);
  });
  it('keeps a whole chapter in reading order', () => {
    const c = directSet('01-intro', undefined, manifest);
    expect(c?.questions.map((x) => x.src)).toEqual(
      questionsForSet('01-intro', manifest).map((x) => x.src),
    );
  });
  it('returns null for an unknown set', () => {
    expect(directSet('nope', 5, manifest)).toBeNull();
  });
});

describe('shuffleOptions', () => {
  it('keeps every option and the answer, and leaves the input alone', () => {
    const qs = [q('Alpha'), q('Beta')];
    const out = shuffleOptions(qs);
    out.forEach((x, i) => {
      expect(x.options.map((o) => o.id).sort()).toEqual(['a', 'b']);
      expect(x.answer).toBe(qs[i].answer);
    });
    expect(qs[0].options.map((o) => o.id)).toEqual(['a', 'b']);
  });
  it('produces more than one order over many runs', () => {
    const orders = new Set(
      Array.from({ length: 50 }, () =>
        shuffleOptions([q('Alpha')])[0]
          .options.map((o) => o.id)
          .join(''),
      ),
    );
    expect(orders.size).toBe(2);
  });
});

describe('questionsByIds', () => {
  it('resolves ids in the given order and skips unknown ones', () => {
    const out = questionsByIds(['q-Gamma', 'nope', 'q-Alpha'], manifest);
    expect(out.map((x) => x.id)).toEqual(['q-Gamma', 'q-Alpha']);
  });
});

describe('failedSetName', () => {
  it('prefixes once, even when practising failures of failures', () => {
    expect(failedSetName('Examen completo')).toBe('Falladas · Examen completo');
    expect(failedSetName('Falladas · Examen completo')).toBe('Falladas · Examen completo');
  });
});
