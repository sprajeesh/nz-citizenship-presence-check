import { describe, expect, it } from 'vitest';
import type { CellModel } from './analysis';
import { buildMonths, weekdayIndex } from './calendar';

const cell = (date: string) => ({ date }) as CellModel;

describe('weekdayIndex', () => {
  it('is Monday-first', () => {
    expect(weekdayIndex('2027-05-10')).toBe(0); // Monday
    expect(weekdayIndex('2027-05-12')).toBe(2); // Wednesday
    expect(weekdayIndex('2027-05-16')).toBe(6); // Sunday
    expect(weekdayIndex('1970-01-01')).toBe(3); // Thursday
  });
});

describe('buildMonths', () => {
  it('groups cells by month with leading blanks and titles', () => {
    const months = buildMonths([
      cell('2027-04-29'),
      cell('2027-04-30'),
      cell('2027-05-01'),
      cell('2027-05-02'),
    ]);
    expect(months.map((m) => [m.key, m.title, m.cells.length])).toEqual([
      ['2027-04', 'April 2027', 2],
      ['2027-05', 'May 2027', 2],
    ]);
    expect(months[1]?.blanks).toBe(5); // 1 May 2027 is a Saturday
  });

  it('returns nothing for no cells', () => {
    expect(buildMonths([])).toEqual([]);
  });
});
