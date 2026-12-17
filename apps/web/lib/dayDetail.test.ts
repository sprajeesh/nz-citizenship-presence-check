import { evaluate } from '@kcp/domain';
import { describe, expect, it } from 'vitest';
import { buildDayDetail } from './dayDetail';
import { validTrips } from './state';
import { exampleState } from '@/lib/testState';

const state = exampleState();
const input = { residenceStart: state.residenceStart, trips: validTrips(state.trips) };

describe('buildDayDetail', () => {
  it('summarises an eligible date with its periods and total', () => {
    const view = buildDayDetail(evaluate(input, '2027-04-10'), state.trips);
    expect(view.title).toBe('10 April 2027');
    expect(view.statusText).toBe('Eligible, 0 days to spare.');
    expect(view.periods.map((p) => p.daysPresent)).toEqual([246, 314, 365, 240, 263]);
    expect(view.periods[3]).toMatchObject({ pass: true, spare: 0 });
    expect(view.total).toMatchObject({ value: 1428, required: 1350, pass: true });
    expect(view.why).toBeNull();
    expect(view.periods[0]?.range).toBe('10 Apr 2026 to 9 Apr 2027');
  });

  it('explains a failing date and names the trip responsible', () => {
    const view = buildDayDetail(evaluate(input, '2027-06-14'), state.trips);
    expect(view.statusText).toBe('Not eligible, 1 day short.');
    expect(view.why).toBe('Why this date fails: period 5 has 239 days, 1 day short of 240.');
    expect(view.blamedTrips).toEqual([{ id: 'b', label: 'Trip 2 (7 Feb to 14 Aug 2023)' }]);
  });

  it('flags an unavailable date without a failure reason', () => {
    const view = buildDayDetail(evaluate(input, '2027-01-15'), state.trips);
    expect(view.statusText).toMatch(/^Unavailable/);
    expect(view.why).toBeNull();
  });

  it('keeps bar fractions within 0..1', () => {
    const view = buildDayDetail(evaluate(input, '2027-06-14'), state.trips);
    for (const p of view.periods) {
      expect(p.fill).toBeGreaterThanOrEqual(0);
      expect(p.fill).toBeLessThanOrEqual(1);
      expect(p.threshold).toBeGreaterThan(0.6);
    }
  });
});
