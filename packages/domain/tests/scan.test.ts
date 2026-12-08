import { describe, expect, it } from 'vitest';
import { exampleInput } from '../src/testing/fixtures';
import { bestDate } from '../src/best-date';
import { nextEligible, scan } from '../src/scan';
import { findWindows } from '../src/windows';
import type { DateResult } from '../src/model/types';

const input = exampleInput({ left: '2026-11-25', returned: '2027-03-25' });

describe('scan windows for the 2026-11-25 → 2027-03-25 trip', () => {
  const results = scan(input, '2027-03-26', '2027-09-30');

  it('opens on 10 Apr 2027 and closes on 13 Jun 2027', () => {
    expect(findWindows(results, 0)).toEqual([{ from: '2027-04-10', to: '2027-06-13' }]);
    expect(results.find((r) => r.date === '2027-06-14')?.status).toBe('ineligible');
  });

  it('has a best margin of 6, away from both window edges', () => {
    const best = bestDate(results, 0);
    expect(best?.margin).toBe(6);
    expect(best?.date).toBe('2027-05-12');
  });

  it('shrinks the window when a safety margin is required', () => {
    const [w] = findWindows(results, 3);
    expect(w).toBeDefined();
    expect(w!.from > '2027-04-10').toBe(true);
  });
});

describe('nextEligible', () => {
  it('finds the earliest eligible date', () => {
    expect(nextEligible(input, '2027-01-01')?.date).toBe('2027-04-10');
  });

  it('returns null when nothing qualifies within the horizon', () => {
    expect(nextEligible({ residenceStart: '2026-01-01', trips: [] }, '2026-06-01', 1)).toBeNull();
  });
});

describe('bestDate / findWindows on synthetic results', () => {
  const r = (date: string, margin: number, status: DateResult['status'] = 'eligible') =>
    ({ date, margin, status }) as DateResult;

  it('picks the middle of the longest tied run', () => {
    const results = [
      r('2027-01-01', 5),
      r('2027-01-02', 5),
      r('2027-01-03', 2),
      r('2027-01-04', 5),
      r('2027-01-05', 5),
      r('2027-01-06', 5),
      r('2027-01-07', 5),
      r('2027-01-08', 5),
    ];
    expect(bestDate(results, 0)?.date).toBe('2027-01-06');
  });

  it('returns null with no eligible dates', () => {
    expect(bestDate([r('2027-01-01', -1, 'ineligible')], 0)).toBeNull();
    expect(findWindows([r('2027-01-01', -1, 'ineligible')], 0)).toEqual([]);
  });

  it('splits windows at unavailable days and date gaps', () => {
    const results = [
      r('2027-01-01', 1),
      r('2027-01-02', 1),
      r('2027-01-03', 1, 'unavailable'),
      r('2027-01-04', 1),
    ];
    expect(findWindows(results, 0)).toEqual([
      { from: '2027-01-01', to: '2027-01-02' },
      { from: '2027-01-04', to: '2027-01-04' },
    ]);
  });

  it('rejects a reversed scan range', () => {
    expect(() => scan(input, '2027-02-01', '2027-01-01')).toThrow(RangeError);
  });
});
