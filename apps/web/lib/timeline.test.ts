import { describe, expect, it } from 'vitest';
import { validTrips } from './state';
import { exampleState } from '@/lib/testState';
import { buildTimeline } from './timeline';

const s = exampleState();
const input = { residenceStart: s.residenceStart, trips: validTrips(s.trips) };

describe('buildTimeline', () => {
  const t = buildTimeline(input, '2027-05-01');

  it('spans the five years before the date', () => {
    expect(t.from).toBe('2022-05-01');
    expect(t.to).toBe('2027-05-01');
    expect(t.segments[0]?.start).toBe('2022-05-01');
    expect(t.segments.at(-1)?.end).toBe('2027-05-01');
  });

  it('covers the whole bar with no overlaps and sums to 100%', () => {
    expect(t.segments.reduce((n, x) => n + x.widthPct, 0)).toBeCloseTo(100, 6);
    for (let i = 1; i < t.segments.length; i++) {
      expect(t.segments[i]!.start).toBe(t.segments[i - 1]!.end);
    }
  });

  it('draws trips as gaps, clipped to the window', () => {
    const absent = t.segments.filter((x) => x.kind === 'absent');
    // trip a started 2022-03 so only its tail (to 21 May) is inside; then trips b, c and the planned one
    expect(absent.map((x) => x.days)).toEqual([20, 187, 51, 119]);
    expect(t.summary).toBe('Five years to 1 May 2027: 4 absences totalling 377 days.');
  });

  it('marks four period boundaries', () => {
    expect(t.boundaries).toHaveLength(4);
    expect(t.boundaries[0]).toBeCloseTo(20, 0);
  });

  it('shows time before residence as its own gap', () => {
    const late = buildTimeline({ residenceStart: '2025-05-01', trips: [] }, '2027-05-01');
    expect(late.segments.map((x) => x.kind)).toEqual(['before-residence', 'present']);
    expect(late.summary).toMatch(/no absences/);
  });

  it('is all present with no trips', () => {
    const t0 = buildTimeline({ residenceStart: '2019-01-01', trips: [] }, '2027-05-01');
    expect(t0.segments).toHaveLength(1);
    expect(t0.segments[0]?.widthPct).toBeCloseTo(100);
  });
});
