import {
  addYears,
  evaluate,
  MAX_DATE,
  MAX_TRIPS,
  nextEligible,
  toDayNumber,
  type DateResult,
  type Input,
} from '@kcp/domain';
import { SEARCH_YEARS } from './dashboard';
import { plural } from './format';

/**
 * "What if I travel again?" Runs the real engine on the recorded trips plus one hypothetical trip
 * held only in component state. Recorded trips are never modified.
 */

export const SCENARIO_TRIP_ID = '__what-if__';

export type ScenarioDraft = { left: string; returned: string };

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** A message when the dates cannot be run, otherwise null. */
export function validateScenario(
  draft: ScenarioDraft,
  today: string,
  tripCount: number,
): string | null {
  if (!ISO.test(draft.left) || !ISO.test(draft.returned)) {
    return 'Enter both a departure and a return date.';
  }
  if (draft.returned < draft.left) return 'The return date cannot be before the departure date.';
  if (draft.left < today) return 'Choose a departure date from today onward.';
  const horizon = addYears(toDayNumber(today), SEARCH_YEARS);
  if (draft.left > MAX_DATE || toDayNumber(draft.returned) > horizon) {
    return `These dates are outside the range the planner calculates (${SEARCH_YEARS} years from today).`;
  }
  if (tripCount >= MAX_TRIPS) return `The planner supports at most ${MAX_TRIPS} trips.`;
  return null;
}

export type PeriodDelta = { index: number; before: number; after: number };

export type ScenarioImpact = {
  /** The date both versions are compared on: the current earliest date, or today if none. */
  comparedOn: string;
  comparedOnIsEarliest: boolean;
  periods: PeriodDelta[];
  total: { before: number; after: number };
  /** The lowest annual figure, before and after. */
  lowest: { before: number; after: number };
  /** The hypothetical trip leaves you abroad on the compared date. */
  abroadOnComparedDate: boolean;
  earliest: { before: string | null; after: string | null; shiftDays: number | null };
  /** The hypothetical dates overlap a recorded trip; the engine merges them. */
  overlapsRecorded: boolean;
  /** Plain-language summary of the earliest-date change. */
  summary: string;
};

const withTrip = (input: Input, d: ScenarioDraft): Input => ({
  ...input,
  trips: [
    ...input.trips,
    { id: SCENARIO_TRIP_ID, left: d.left, returned: d.returned, planned: true },
  ],
});

const lowest = (r: DateResult) => Math.min(...r.periods.map((p) => p.daysPresent));

export function runScenario(input: Input, today: string, draft: ScenarioDraft): ScenarioImpact {
  const scenario = withTrip(input, draft);
  const beforeEarliest = nextEligible(input, today, SEARCH_YEARS, 0);
  const afterEarliest = nextEligible(scenario, today, SEARCH_YEARS, 0);
  const comparedOn = beforeEarliest?.date ?? today;
  const before = evaluate(input, comparedOn);
  const after = evaluate(scenario, comparedOn);

  const shiftDays =
    beforeEarliest && afterEarliest
      ? toDayNumber(afterEarliest.date) - toDayNumber(beforeEarliest.date)
      : null;

  let summary: string;
  if (!beforeEarliest && !afterEarliest) summary = 'No qualifying date is found either way.';
  else if (beforeEarliest && !afterEarliest) {
    summary = `This trip would push your earliest date out of the next ${SEARCH_YEARS} years.`;
  } else if (!beforeEarliest) {
    summary = 'With this trip a qualifying date appears that was not found before.';
  } else if (shiftDays === 0) summary = 'Your earliest potential date does not change.';
  else if ((shiftDays ?? 0) > 0) {
    summary = `Your earliest potential date moves ${plural(shiftDays!, 'day')} later.`;
  } else summary = `Your earliest potential date moves ${plural(-shiftDays!, 'day')} earlier.`;

  return {
    comparedOn,
    comparedOnIsEarliest: beforeEarliest !== null,
    periods: before.periods.map((p, i) => ({
      index: p.index,
      before: p.daysPresent,
      after: after.periods[i]?.daysPresent ?? p.daysPresent,
    })),
    total: { before: before.total, after: after.total },
    lowest: { before: lowest(before), after: lowest(after) },
    abroadOnComparedDate: after.status === 'unavailable' && before.status !== 'unavailable',
    earliest: {
      before: beforeEarliest?.date ?? null,
      after: afterEarliest?.date ?? null,
      shiftDays,
    },
    overlapsRecorded: input.trips.some((t) => draft.left < t.returned && t.left < draft.returned),
    summary,
  };
}
