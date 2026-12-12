import { nextEligible, type Input } from '@kcp/domain';
import { describe, expect, it } from 'vitest';
import { runScenario, SCENARIO_TRIP_ID, validateScenario } from './scenario';

const TODAY = '2026-12-08';
// Residence from 2022-09-01: year 5 only reaches 240 days from 2027-04-29.
const input: Input = { residenceStart: '2022-09-01', trips: [] };

describe('validateScenario', () => {
  const ok = { left: '2027-01-01', returned: '2027-02-01' };
  it('accepts a future trip', () => expect(validateScenario(ok, TODAY, 0)).toBeNull());
  it('needs both dates', () =>
    expect(validateScenario({ left: '2027-01-01', returned: '' }, TODAY, 0)).toMatch(/both/));
  it('rejects a reversed trip', () =>
    expect(validateScenario({ left: '2027-02-01', returned: '2027-01-01' }, TODAY, 0)).toMatch(
      /before the departure/,
    ));
  it('rejects past departures', () =>
    expect(validateScenario({ left: '2026-01-01', returned: '2026-02-01' }, TODAY, 0)).toMatch(
      /from today/,
    ));
  it('flags dates beyond the calculation range', () =>
    expect(validateScenario({ left: '2040-01-01', returned: '2040-02-01' }, TODAY, 0)).toMatch(
      /outside the range/,
    ));
  it('respects the trip cap', () =>
    expect(validateScenario(ok, TODAY, 100)).toMatch(/at most 100/));
});

describe('runScenario', () => {
  it('a short trip lowers the totals by exactly its absent days and keeps the date', () => {
    const r = runScenario(input, TODAY, { left: '2027-01-01', returned: '2027-02-01' });
    expect(r.comparedOn).toBe('2027-04-29');
    expect(r.comparedOnIsEarliest).toBe(true);
    // Absent days are Jan 2 to Jan 31 inclusive: 30.
    expect(r.total.after).toBe(r.total.before - 30);
    expect(r.periods[0]!.after).toBe(r.periods[0]!.before - 30);
    expect(r.earliest.shiftDays).toBe(0);
    expect(r.summary).toBe('Your earliest potential date does not change.');
  });

  it('a long trip pushes the date later, matching the engine', () => {
    const draft = { left: '2027-01-01', returned: '2027-08-01' };
    const r = runScenario(input, TODAY, draft);
    const engine = nextEligible(
      {
        ...input,
        trips: [{ id: 'x', left: draft.left, returned: draft.returned, planned: true }],
      },
      TODAY,
      10,
      0,
    )!;
    expect(r.earliest.after).toBe(engine.date);
    expect(r.earliest.shiftDays).toBeGreaterThan(0);
    expect(r.summary).toMatch(/later/);
  });

  it('never mutates the recorded trips', () => {
    const recorded: Input = {
      residenceStart: '2022-09-01',
      trips: [{ id: 'a', left: '2025-01-01', returned: '2025-02-01' }],
    };
    const snapshot = JSON.stringify(recorded);
    runScenario(recorded, TODAY, { left: '2027-01-01', returned: '2027-02-01' });
    expect(JSON.stringify(recorded)).toBe(snapshot);
    expect(recorded.trips.some((t) => t.id === SCENARIO_TRIP_ID)).toBe(false);
  });

  it('notes overlap with a recorded trip, which the engine merges', () => {
    const recorded: Input = {
      residenceStart: '2022-09-01',
      trips: [{ id: 'a', left: '2027-01-10', returned: '2027-02-10', planned: true }],
    };
    const r = runScenario(recorded, TODAY, { left: '2027-01-20', returned: '2027-02-05' });
    expect(r.overlapsRecorded).toBe(true);
    expect(r.total.after).toBe(r.total.before); // fully inside the existing trip
  });
});
