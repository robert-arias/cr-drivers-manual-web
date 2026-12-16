import { describe, it, expect } from 'vitest';
import { dayLabel } from './format';

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).getTime();

describe('dayLabel', () => {
  const now = at(2026, 12, 15, 9);
  it('names today and yesterday', () => {
    expect(dayLabel(at(2026, 12, 15, 1), now)).toBe('Hoy');
    expect(dayLabel(at(2026, 12, 14, 23), now)).toBe('Ayer');
  });
  it('spells out older days, with the year only when it differs', () => {
    expect(dayLabel(at(2026, 12, 10), now)).toMatch(/10 de diciembre$/);
    expect(dayLabel(at(2025, 12, 10), now)).toMatch(/2025/);
  });
});
