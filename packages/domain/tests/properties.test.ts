import { describe, expect, it } from 'vitest';
import { addYears, fromDayNumber, toDayNumber } from '../src/calendar/dates';
import { evaluate } from '../src/evaluate';
import type { Input, Trip } from '../src/model/types';

/** Small deterministic PRNG (mulberry32) so failures are reproducible. */
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BASE = toDayNumber('2019-04-05');
const int = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));

function randomTrip(r: () => number, id: string): Trip {
  const left = BASE + int(r, 0, 3000);
  return {
    id,
    left: fromDayNumber(left),
    returned: fromDayNumber(left + int(r, 0, 120)),
    planned: r() < 0.3,
  };
}

function randomCase(seed: number) {
  const r = rng(seed);
  const trips = Array.from({ length: int(r, 0, 8) }, (_, i) => randomTrip(r, `t${i}`));
  const input: Input = { residenceStart: fromDayNumber(BASE), trips };
  const date = fromDayNumber(BASE + int(r, 0, 3400));
  return { r, input, date };
}

const CASES = 300;

describe('properties', () => {
  it('adding a trip never increases the margin', () => {
    for (let seed = 1; seed <= CASES; seed++) {
      const { r, input, date } = randomCase(seed);
      const extended = { ...input, trips: [...input.trips, randomTrip(r, 'extra')] };
      const before = evaluate(input, date);
      const after = evaluate(extended, date);
      expect(after.margin, `seed ${seed}`).toBeLessThanOrEqual(before.margin);
      expect(after.total, `seed ${seed}`).toBeLessThanOrEqual(before.total);
    }
  });

  it('lengthening a trip never increases the margin', () => {
    for (let seed = 1; seed <= CASES; seed++) {
      const { r, input, date } = randomCase(seed);
      if (input.trips.length === 0) continue;
      const i = int(r, 0, input.trips.length - 1);
      const chosen = input.trips[i]!;
      const longer = {
        ...chosen,
        returned: fromDayNumber(toDayNumber(chosen.returned) + int(r, 1, 60)),
      };
      const trips = input.trips.map((t, j) => (j === i ? longer : t));
      expect(evaluate({ ...input, trips }, date).margin, `seed ${seed}`).toBeLessThanOrEqual(
        evaluate(input, date).margin,
      );
    }
  });

  it('strict counting never increases the margin', () => {
    for (let seed = 1; seed <= CASES; seed++) {
      const { input, date } = randomCase(seed);
      expect(
        evaluate({ ...input, strictCounting: true }, date).margin,
        `seed ${seed}`,
      ).toBeLessThanOrEqual(evaluate(input, date).margin);
    }
  });

  it('ignores trip order and keeps each period count within 0..period length', () => {
    for (let seed = 1; seed <= CASES; seed++) {
      const { input, date } = randomCase(seed);
      const reversed = { ...input, trips: [...input.trips].reverse() };
      const a = evaluate(input, date);
      const b = evaluate(reversed, date);
      expect(b.periods, `seed ${seed}`).toEqual(a.periods);
      for (const p of a.periods) {
        expect(p.daysPresent).toBeGreaterThanOrEqual(0);
        expect(p.daysPresent).toBeLessThanOrEqual(toDayNumber(p.end) - toDayNumber(p.start));
      }
    }
  });

  it('keeps period boundaries on the calendar regardless of machine time zone', () => {
    // Includes the NZ (Sept) and US (March) DST switch dates and a leap day.
    for (const date of ['2026-09-27', '2027-03-14', '2028-02-29', '2024-04-07']) {
      const r = evaluate({ residenceStart: '2010-01-01', trips: [] }, date);
      expect(r.periods[0]?.end).toBe(date);
      expect(r.periods[0]?.start).toBe(fromDayNumber(addYears(toDayNumber(date), -1)));
      expect(r.periods.map((p) => p.daysPresent).every((n) => n === 365 || n === 366)).toBe(true);
    }
  });
});
