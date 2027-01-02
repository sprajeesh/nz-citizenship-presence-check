import { describe, expect, it } from 'vitest';
import { fromDayNumber, toDayNumber } from '../src/calendar/dates';
import { evaluate } from '../src/evaluate';
import { nextEligible } from '../src/scan';
import type { Trip } from '../src/model/types';

const RESIDENT_LONG_AGO = '2015-01-01';
const DATE = '2027-03-01';

/** A trip with exactly `absent` days away under default counting. */
const away = (id: string, left: string, absent: number): Trip => ({
  id,
  left,
  returned: fromDayNumber(toDayNumber(left) + absent + 1),
});

const run = (trips: Trip[], date = DATE, residenceStart = RESIDENT_LONG_AGO) =>
  evaluate({ residenceStart, trips }, date);

describe('boundaries', () => {
  it.each([
    [125, 240, 'eligible'],
    [126, 239, 'ineligible'],
  ])('%i days away in one period leaves %i', (absent, present, status) => {
    const r = run([away('a', '2026-04-01', absent)]);
    expect(r.periods[0]?.daysPresent).toBe(present);
    expect(r.status).toBe(status);
  });

  it.each([
    [76, 1350, 'eligible'],
    [77, 1349, 'ineligible'],
  ])('%i days away in the fifth period makes a total of %i', (last, total, status) => {
    const trips = ['2026', '2025', '2024', '2023'].map((y) => away(y, `${y}-04-01`, 100));
    const r = run([...trips, away('last', '2022-04-01', last)]);
    expect(r.total).toBe(total);
    expect(r.status).toBe(status);
  });

  it('splits a trip that crosses a period boundary', () => {
    const r = run([{ id: 'a', left: '2026-02-19', returned: '2026-03-11' }]);
    expect(r.periods.map((p) => p.daysPresent).slice(0, 2)).toEqual([355, 356]);
  });

  it('handles a 29 February application date without gaps between periods', () => {
    const r = run([], '2028-02-29');
    expect(r.periods.map((p) => p.daysPresent)).toEqual([366, 365, 365, 365, 366]);
    r.periods.slice(1).forEach((p, i) => expect(p.end).toBe(r.periods[i]?.start));
  });

  it('can be met before five years of residence, once the oldest period has 240 days', () => {
    const r = nextEligible({ residenceStart: '2022-01-01', trips: [] }, '2022-01-01');
    expect(r?.date).toBe('2026-08-29');
    expect(r?.periods[4]?.daysPresent).toBe(240);
  });
});
