import { describe, expect, it } from 'vitest';
import { addYears, fromDayNumber, toDayNumber } from '../../src/calendar/dates';

describe('toDayNumber / fromDayNumber', () => {
  it('maps the epoch to 0', () => {
    expect(toDayNumber('1970-01-01')).toBe(0);
    expect(fromDayNumber(0)).toBe('1970-01-01');
  });

  it('round-trips and is consecutive across month and leap boundaries', () => {
    expect(toDayNumber('2024-03-01') - toDayNumber('2024-02-28')).toBe(2);
    expect(toDayNumber('2023-03-01') - toDayNumber('2023-02-28')).toBe(1);
    for (const iso of ['2019-04-05', '2024-02-29', '2027-06-14', '1999-12-31']) {
      expect(fromDayNumber(toDayNumber(iso))).toBe(iso);
    }
  });

  it.each(['2024-2-9', '2024-02-30', '2023-02-29', '2024-13-01', '', 'tomorrow', '12-03-2022'])(
    'rejects %j',
    (bad) => {
      expect(() => toDayNumber(bad)).toThrow(RangeError);
    },
  );
});

describe('addYears', () => {
  it('keeps the same month and day', () => {
    expect(fromDayNumber(addYears(toDayNumber('2026-11-25'), -1))).toBe('2025-11-25');
    expect(fromDayNumber(addYears(toDayNumber('2026-11-25'), 2))).toBe('2028-11-25');
  });

  it('turns 29 February into 28 February when the target year is not a leap year', () => {
    const feb29 = toDayNumber('2028-02-29');
    expect(fromDayNumber(addYears(feb29, -1))).toBe('2027-02-28');
    expect(fromDayNumber(addYears(feb29, -4))).toBe('2024-02-29');
    expect(fromDayNumber(addYears(feb29, 1))).toBe('2029-02-28');
  });
});
