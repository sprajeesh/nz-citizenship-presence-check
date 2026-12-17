import { describe, expect, it } from 'vitest';
import { analyze, buildVerdict } from './analysis';
import { buildDashboard } from './dashboard';
import { buildPrintView } from './printView';
import { exampleState } from '@/lib/testState';

const state = exampleState();
const analysis = analyze(state, '2026-12-08')!;
const view = buildPrintView(
  state,
  analysis,
  buildVerdict(analysis),
  '2026-12-08',
  buildDashboard(state, analysis),
);

describe('buildPrintView', () => {
  it('summarises inputs', () => {
    expect(view.generated).toBe('8 December 2026');
    expect(view.residenceStart).toBe('5 April 2019');
    expect(view.trips).toHaveLength(4);
    expect(view.trips[0]).toMatchObject({
      position: 1,
      left: '12 Mar 2022',
      returned: '21 May 2022',
      days: '70 days',
      planned: false,
    });
    expect(view.trips[3]?.planned).toBe(true);
    expect(view.settingsNote).toMatch(
      /Departure and return days counted as present; safety buffer 0 days/,
    );
  });

  it('includes the verdict and the safest date period table', () => {
    expect(view.headline).toMatch(/^You can apply from 10 Apr to 13 Jun 2027/);
    expect(view.bestDate?.date).toBe('12 May 2027');
    expect(view.bestDate?.periods.map((p) => p.days)).toEqual([246, 314, 365, 272, 263]);
    expect(view.bestDate?.total).toBe(1460);
  });

  it('has no best date table when nothing qualifies', () => {
    const none = analyze({ ...state, trips: [], residenceStart: '2026-06-01' }, '2026-12-08')!;
    expect(
      buildPrintView(state, none, buildVerdict(none), '2026-12-08', buildDashboard(state, none))
        .bestDate,
    ).toBeNull();
  });
});
