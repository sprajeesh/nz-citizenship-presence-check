import { describe, expect, it } from 'vitest';
import { toDayNumber as d } from '../../src/calendar/dates';
import {
  absentInterval,
  isAbsent,
  mergeIntervals,
  overlapDays,
  TripError,
} from '../../src/model/trips';

const trip = (left: string, returned: string) => ({ id: 't', left, returned });

describe('absentInterval', () => {
  it('default: departure and return days are present', () => {
    expect(absentInterval(trip('2022-03-12', '2022-03-15'), false)).toEqual({
      start: d('2022-03-13'),
      end: d('2022-03-15'),
    });
  });

  it('strict: departure day is absent, return day present', () => {
    expect(absentInterval(trip('2022-03-12', '2022-03-15'), true)).toEqual({
      start: d('2022-03-12'),
      end: d('2022-03-15'),
    });
  });

  it('has no absent days for a same-day or next-day trip by default', () => {
    expect(absentInterval(trip('2022-03-12', '2022-03-12'), false)).toBeNull();
    expect(absentInterval(trip('2022-03-12', '2022-03-13'), false)).toBeNull();
    expect(absentInterval(trip('2022-03-12', '2022-03-12'), true)).toBeNull();
  });

  it('rejects a return before departure', () => {
    expect(() => absentInterval(trip('2022-03-12', '2022-03-11'), false)).toThrow(TripError);
  });
});

describe('mergeIntervals', () => {
  it('merges overlapping and touching intervals, leaves gaps alone', () => {
    const merged = mergeIntervals([
      { start: 30, end: 40 },
      { start: 1, end: 10 },
      { start: 5, end: 12 },
      { start: 12, end: 15 },
    ]);
    expect(merged).toEqual([
      { start: 1, end: 15 },
      { start: 30, end: 40 },
    ]);
  });
});

describe('overlapDays / isAbsent', () => {
  it('counts shared days of half-open intervals', () => {
    expect(overlapDays({ start: 0, end: 10 }, { start: 5, end: 20 })).toBe(5);
    expect(overlapDays({ start: 0, end: 5 }, { start: 5, end: 9 })).toBe(0);
  });

  it('treats the end as exclusive', () => {
    const m = [{ start: 3, end: 6 }];
    expect([2, 3, 5, 6].map((x) => isAbsent(m, x))).toEqual([false, true, true, false]);
  });
});
