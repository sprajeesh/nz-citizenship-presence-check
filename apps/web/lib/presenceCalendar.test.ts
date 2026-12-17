import { describe, expect, it } from 'vitest';
import { analyze } from './analysis';
import { buildDashboard } from './dashboard';
import {
  buildPresenceMonth,
  calendarRange,
  clampMonth,
  describeTrip,
  shiftMonth,
} from './presenceCalendar';
import { exampleState } from '@/lib/testState';

const TODAY = '2026-12-08';
const state = exampleState();
const input = analyze(state, TODAY)!.input;
const marks = { application: '2027-04-10', today: TODAY };

describe('buildPresenceMonth', () => {
  it('marks departure and return days as present under default counting', () => {
    const m = buildPresenceMonth(input, '2022-03', marks);
    const left = m.days.find((d) => d.date === '2022-03-12')!;
    expect(left).toMatchObject({ departure: true, kind: 'present', tripId: 'a' });
    expect(m.days.find((d) => d.date === '2022-03-13')!.kind).toBe('absent');
  });

  it('follows strict counting: the departure day is absent', () => {
    const strict = { ...input, strictCounting: true };
    const left = buildPresenceMonth(strict, '2022-03', marks).days.find(
      (d) => d.date === '2022-03-12',
    )!;
    expect(left.kind).toBe('absent');
  });

  it('agrees with the dashboard: absent days across the trip equal its counted days', () => {
    let absent = 0;
    for (const key of ['2022-03', '2022-04', '2022-05']) {
      absent += buildPresenceMonth(input, key, marks).days.filter(
        (d) => d.kind === 'absent',
      ).length;
    }
    const dash = buildDashboard(state, analyze(state, TODAY)!);
    const trip1 = dash.today.periods.flatMap((p) => p.trips).find((t) => t.id === 'a')!;
    expect(absent).toBe(trip1.absentDays + 0);
    expect(absent).toBe(69);
  });

  it('flags the return day, application date and today', () => {
    expect(
      buildPresenceMonth(input, '2022-05', marks).days.find((d) => d.date === '2022-05-21')!
        .returned,
    ).toBe(true);
    const apr = buildPresenceMonth(input, '2027-04', marks).days.find((d) => d.application)!;
    expect(apr.date).toBe('2027-04-10');
    expect(apr.label).toMatch(/earliest potential application date/);
    expect(buildPresenceMonth(input, '2026-12', marks).days.find((d) => d.today)?.date).toBe(TODAY);
  });

  it('shows days before the residence start as such', () => {
    const m = buildPresenceMonth(input, '2019-03', marks);
    expect(m.days.every((d) => d.kind === 'before-residence')).toBe(true);
  });

  it('lays out weeks Monday-first', () => {
    const m = buildPresenceMonth(input, '2026-12', marks);
    expect(m.title).toBe('December 2026');
    expect(m.blanks).toBe(1); // 1 Dec 2026 is a Tuesday
    expect(m.days).toHaveLength(31);
  });

  it('marks planned trips', () => {
    expect(
      buildPresenceMonth(input, '2027-01', marks).days.every(
        (d) => d.planned && d.tripId === 'planned',
      ),
    ).toBe(true);
  });
});

describe('month navigation', () => {
  it('shifts across year boundaries', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2027-01', -1)).toBe('2026-12');
    expect(shiftMonth('2027-03', -12)).toBe('2026-03');
  });
  it('limits the range to the counted five years and the trips', () => {
    const r = calendarRange(input, '2027-04-10', TODAY);
    expect(r).toEqual({ first: '2022-04', last: '2027-04' });
    expect(clampMonth('2019-01', r)).toBe('2022-04');
    expect(clampMonth('2030-01', r)).toBe('2027-04');
  });
  it('keeps the range ordered when residence starts in the future', () => {
    expect(calendarRange({ residenceStart: '2040-01-01', trips: [] }, TODAY, TODAY)).toEqual({
      first: '2026-12',
      last: '2026-12',
    });
  });
  it('starts at the residence date when it is later than five years back', () => {
    expect(
      calendarRange({ residenceStart: '2025-06-15', trips: [] }, '2027-01-01', TODAY).first,
    ).toBe('2025-06');
  });
});

describe('describeTrip', () => {
  it('gives dates and duration', () => {
    const t = describeTrip(input, 'a')!;
    expect(t.duration).toBe('70 days');
    expect(t.planned).toBe(false);
    expect(describeTrip(input, 'planned')!.planned).toBe(true);
    expect(describeTrip(input, 'nope')).toBeNull();
  });
});
