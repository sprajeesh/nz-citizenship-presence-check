import { evaluate, nextEligible } from '@kcp/domain';
import { describe, expect, it } from 'vitest';
import { analyze } from './analysis';
import { buildDashboard, describeDistance, describeStatus, STATUS_DISCLAIMER } from './dashboard';
import { emptyState, type PlannerState } from './state';
import { exampleState } from '@/lib/testState';

const TODAY = '2026-12-08';
const dashFor = (s: PlannerState) => buildDashboard(s, analyze(s, TODAY)!);
const withSettings = (s: PlannerState, patch: Partial<PlannerState['settings']>): PlannerState => ({
  ...s,
  settings: { ...s.settings, ...patch },
});
const trip = (id: string, left: string, returned: string) => ({
  id,
  left,
  returned,
  planned: false,
});

describe('buildDashboard with the example', () => {
  const state = exampleState();
  const analysis = analyze(state, TODAY)!;
  const dash = buildDashboard(state, analysis);

  it('takes every figure from the engine', () => {
    const engine = evaluate(analysis.input, TODAY);
    expect(dash.today.periods.map((p) => p.daysPresent)).toEqual(
      engine.periods.map((p) => p.daysPresent),
    );
    expect(dash.today.total.present).toBe(engine.total);
    const earliest = nextEligible(analysis.input, TODAY, 10, 0)!;
    expect(dash.dates.earliest?.date).toBe(earliest.date);
    expect(dash.atEarliest?.periods.map((p) => p.daysPresent)).toEqual(
      earliest.periods.map((p) => p.daysPresent),
    );
  });

  it('finds the earliest date and how long it stays open', () => {
    expect(dash.dates.earliest?.date).toBe('2027-04-10');
    expect(dash.dates.windowEnd).toBe('2027-06-13');
    expect(dash.dates.windowOpenEnded).toBe(false);
  });

  it('reports the annual shortfall even though the total passes', () => {
    const year4 = dash.today.periods[3]!;
    expect(year4.daysPresent).toBe(178);
    expect(year4.pass).toBe(false);
    expect(year4.spare).toBe(-62);
    expect(year4.tone).toBe('bad');
    expect(dash.today.total.pass).toBe(true);
    expect(dash.today.allPeriodsPass).toBe(false);
    expect(dash.today.explanation).toMatch(/year 4 is 62 days short of 240/);
    expect(dash.status.status).toBe('not-yet');
  });

  it('accounts for every day of every period', () => {
    for (const b of [dash.today, dash.atEarliest!]) {
      for (const p of b.periods) {
        expect(p.daysPresent + p.absentDays + p.beforeResidenceDays).toBe(p.calendarDays);
      }
    }
  });

  it('lists the trips that fall in a period, with the days they cost', () => {
    const year4 = dash.today.periods[3]!;
    expect(year4.trips.map((t) => [t.position, t.absentDays])).toEqual([[2, 187 - 0]]);
    expect(dash.today.absentTotal).toBe(12 + 51 + 0 + 187 + 69);
  });

  it('counts trips and planned trips', () => {
    expect([dash.tripCount, dash.plannedCount, dash.usedTrips]).toEqual([4, 1, 4]);
  });

  it('uses exact end dates: inclusive in the view, exclusive in the engine', () => {
    expect(dash.atEarliest?.periods[0]).toMatchObject({ start: '2026-04-10', end: '2027-04-09' });
  });
});

describe('scenarios', () => {
  it('no trips: presence is full and the date is today', () => {
    const s = { ...emptyState(), residenceStart: '2015-01-01' };
    const d = dashFor(s);
    expect(d.status.status).toBe('satisfied');
    expect(d.status.headline).toBe('Your presence requirements appear to be satisfied.');
    expect(d.today.absentTotal).toBe(0);
    expect(d.dates.earliest?.date).toBe(TODAY);
    expect(d.tripCount).toBe(0);
  });

  it('total unmet: shows the shortfall and does not call it met', () => {
    const s = { ...emptyState(), residenceStart: '2024-01-01' };
    const d = dashFor(s);
    expect(d.today.total.pass).toBe(false);
    expect(d.today.total.spare).toBeLessThan(0);
    expect(d.today.total.summary).toMatch(/more needed to reach 1,350/);
    expect(d.status.status).not.toBe('satisfied');
    expect(d.today.periods.at(-1)?.beforeResidenceDays).toBeGreaterThan(0);
    // Whatever date it finds must be real.
    const e = d.dates.earliest;
    expect(e?.status).toBe('eligible');
  });

  it('both requirements satisfied on the earliest date', () => {
    const d = dashFor(exampleState());
    expect(d.atEarliest?.allPeriodsPass).toBe(true);
    expect(d.atEarliest?.total.pass).toBe(true);
  });

  it('overlapping and incomplete trips need attention and incomplete ones are left out', () => {
    const s: PlannerState = {
      ...emptyState(),
      residenceStart: '2015-01-01',
      trips: [
        trip('a', '2025-01-01', '2025-03-01'),
        trip('b', '2025-02-01', '2025-04-01'),
        trip('c', '2025-06-01', ''),
      ],
    };
    const d = dashFor(s);
    expect(d.status.status).toBe('attention');
    expect(d.status.headline).toMatch(/3 trips need attention/);
    expect(d.usedTrips).toBe(2);
    expect(d.tripCount).toBe(3);
    // Overlap merges: Jan 2 to Apr 1 exclusive = 89 absent days, counted once.
    expect(d.today.absentTotal).toBe(89);
  });

  it('strict counting only lowers presence, by one per departure inside the window (3 past trips plus the planned one that has begun)', () => {
    const loose = dashFor(exampleState());
    const strict = dashFor(withSettings(exampleState(), { strictCounting: true }));
    expect(strict.today.total.present).toBe(loose.today.total.present - 4);
    expect(strict.today.absentTotal).toBe(loose.today.absentTotal + 4);
  });

  it('buffer: the buffered date is real, not earlier, and has the spare days', () => {
    const d = dashFor(withSettings(exampleState(), { buffer: 7 }));
    expect(d.dates.buffer).toBe(7);
    expect(d.dates.buffered!.date >= d.dates.earliest!.date).toBe(true);
    expect(d.dates.buffered!.margin).toBeGreaterThanOrEqual(7);
    expect(d.dates.earliest!.margin).toBeGreaterThanOrEqual(0);
  });

  it('no buffer: buffered equals earliest', () => {
    const d = dashFor(exampleState());
    expect(d.dates.buffered?.date).toBe(d.dates.earliest?.date);
  });

  it('no qualifying date in range gives null, not an invented date', () => {
    // Residence far in the future relative to the 10-year search.
    const s = { ...emptyState(), residenceStart: '2040-01-01' };
    const d = dashFor(s);
    expect(d.dates.earliest).toBeNull();
    expect(d.atEarliest).toBeNull();
    expect(d.status.detail).toMatch(/No qualifying date was found/);
  });
});

describe('describeStatus', () => {
  const base = { hasResidence: true, issueCount: 0, todayIso: TODAY };
  it('asks for a residence date when there is none', () => {
    const s = describeStatus({ ...base, hasResidence: false, today: null, earliest: null });
    expect(s.status).toBe('insufficient');
  });
  it('is approaching when the earliest date is within 90 days', () => {
    const s = dashFor({ ...emptyState(), residenceStart: '2021-12-08' });
    // Whatever the engine says, the label must follow the rule.
    const gap = s.dates.earliest
      ? (Date.parse(s.dates.earliest.date) - Date.parse(TODAY)) / 86_400_000
      : Infinity;
    expect(s.status.status).toBe(
      s.today.allPeriodsPass && s.today.total.pass
        ? 'satisfied'
        : gap <= 90
          ? 'approaching'
          : 'not-yet',
    );
  });
});

describe('describeDistance', () => {
  it('words short and long gaps', () => {
    expect(describeDistance('2026-12-08', '2026-12-08')).toBe('today');
    expect(describeDistance('2026-12-08', '2026-12-09')).toBe('in 1 day');
    expect(describeDistance('2026-12-08', '2027-04-10')).toBe('in about 4 months');
  });
});

describe('STATUS_DISCLAIMER', () => {
  it('does not present the planned citizenship test as a current requirement', () => {
    expect(STATUS_DISCLAIMER).not.toMatch(/citizenship test/i);
    expect(STATUS_DISCLAIMER).toMatch(/not an official assessment/);
    expect(STATUS_DISCLAIMER).toMatch(/double-check it in the official NZ presence calculator/);
  });
});
