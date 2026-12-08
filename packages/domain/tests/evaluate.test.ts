import { describe, expect, it } from 'vitest';
import { evaluate } from '../src/evaluate';
import { exampleInput } from '../src/testing/fixtures';

const trip = (left: string, returned: string) => ({ left, returned });

const FIXTURES = [
  { extra: undefined, date: '2026-11-25', periods: [365, 314, 366, 178, 296], total: 1519 },
  {
    extra: trip('2026-11-25', '2027-02-24'),
    date: '2027-05-01',
    periods: [275, 314, 365, 261, 263],
    total: 1478,
    margin: 21,
  },
  {
    extra: trip('2026-11-25', '2027-03-24'),
    date: '2027-05-01',
    periods: [247, 314, 365, 261, 263],
    total: 1450,
    margin: 7,
  },
  {
    extra: trip('2026-11-25', '2027-03-25'),
    date: '2027-05-01',
    periods: [246, 314, 365, 261, 263],
    total: 1449,
    margin: 6,
  },
  {
    extra: trip('2026-11-25', '2027-03-25'),
    date: '2027-04-10',
    periods: [246, 314, 365, 240, 263],
    total: 1428,
    margin: 0,
  },
  {
    extra: trip('2026-11-25', '2027-03-30'),
    date: '2027-05-01',
    periods: [241, 314, 365, 261, 263],
    total: 1444,
    margin: 1,
  },
];

describe('evaluate: section 4 fixtures', () => {
  it.each(FIXTURES)('$date with extra trip $extra', ({ extra, date, periods, total, margin }) => {
    const r = evaluate(exampleInput(extra), date);
    expect(r.periods.map((p) => p.daysPresent)).toEqual(periods);
    expect(r.total).toBe(total);
    if (margin === undefined) {
      expect(r.status).toBe('ineligible');
      expect(r.failing).toEqual(['period']);
    } else {
      expect(r.status).toBe('eligible');
      expect(r.margin).toBe(margin);
      expect(r.failing).toEqual([]);
    }
  });

  it('blames the trip that reduced the failing period', () => {
    const r = evaluate(exampleInput(), '2026-11-25');
    expect(r.blamedTripIds).toEqual(['b']); // period 4 holds only the 2023 trip
    expect(r.periods[3]?.spare).toBe(178 - 240);
  });
});

describe('evaluate: rules', () => {
  const base = { residenceStart: '2019-04-05', trips: [] };

  it('reports period boundaries counted backwards from the application date', () => {
    const r = evaluate(base, '2026-11-25');
    expect(r.periods.map((p) => [p.start, p.end])).toEqual([
      ['2025-11-25', '2026-11-25'],
      ['2024-11-25', '2025-11-25'],
      ['2023-11-25', '2024-11-25'],
      ['2022-11-25', '2023-11-25'],
      ['2021-11-25', '2022-11-25'],
    ]);
  });

  it('does not count days before the residence start date', () => {
    const r = evaluate({ residenceStart: '2024-11-25', trips: [] }, '2026-11-25');
    expect(r.periods.map((p) => p.daysPresent)).toEqual([365, 365, 0, 0, 0]);
    expect(r.failing).toEqual(['period', 'total']);
  });

  it('marks dates before residence start unavailable', () => {
    expect(evaluate({ residenceStart: '2024-11-25', trips: [] }, '2024-11-24').status).toBe(
      'unavailable',
    );
  });

  it('marks a date inside a trip unavailable, but not its departure or return day', () => {
    const input = exampleInput(trip('2026-11-25', '2027-03-25'));
    expect(evaluate(input, '2027-01-15').status).toBe('unavailable');
    expect(evaluate(input, '2026-11-25').status).not.toBe('unavailable');
    expect(evaluate(input, '2027-03-25').status).not.toBe('unavailable');
  });

  it('strict counting removes the departure day', () => {
    const extra = trip('2026-11-25', '2027-03-25');
    const loose = evaluate(exampleInput(extra), '2027-05-01');
    const strict = evaluate({ ...exampleInput(extra), strictCounting: true }, '2027-05-01');
    expect(strict.periods[0]?.daysPresent).toBe((loose.periods[0]?.daysPresent ?? 0) - 1);
    // Three of the four departure days fall inside the five periods (trip b left before period 4).
    expect(strict.total).toBe(loose.total - 3);
  });

  it('counts overlapping trips once and treats planned trips like past trips', () => {
    const overlapping = {
      residenceStart: '2019-04-05',
      trips: [
        { id: '1', left: '2026-01-01', returned: '2026-02-10' },
        { id: '2', left: '2026-02-01', returned: '2026-03-01', planned: true },
      ],
    };
    const merged = {
      residenceStart: '2019-04-05',
      trips: [{ id: '1', left: '2026-01-01', returned: '2026-03-01' }],
    };
    expect(evaluate(overlapping, '2026-11-25')).toEqual(evaluate(merged, '2026-11-25'));
  });

  it('rejects a trip returning before it departs', () => {
    const input = {
      residenceStart: '2019-04-05',
      trips: [{ id: 'z', ...trip('2026-02-02', '2026-02-01') }],
    };
    expect(() => evaluate(input, '2026-11-25')).toThrow(/returns before/);
  });
});
