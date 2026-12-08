import {
  DEFAULT_STRICT_COUNTING,
  PERIOD_COUNT,
  REQUIRED_DAYS_PER_PERIOD,
  REQUIRED_DAYS_TOTAL,
} from './rules/constants';
import { addYears, fromDayNumber, toDayNumber, type DayNumber } from './calendar/dates';
import {
  absentInterval,
  isAbsent,
  mergeIntervals,
  overlapDays,
  type Interval,
} from './model/trips';
import type { DateResult, Input, PeriodResult } from './model/types';

/** Input parsed and validated once, so scanning many dates does not repeat the work. */
export type Prepared = {
  residenceStart: DayNumber;
  merged: Interval[];
  perTrip: Array<{ id: string; interval: Interval }>;
};

export function prepare(input: Input): Prepared {
  const strict = input.strictCounting ?? DEFAULT_STRICT_COUNTING;
  const perTrip: Prepared['perTrip'] = [];
  for (const trip of input.trips) {
    const interval = absentInterval(trip, strict);
    if (interval) perTrip.push({ id: trip.id, interval });
  }
  return {
    residenceStart: toDayNumber(input.residenceStart),
    merged: mergeIntervals(perTrip.map((t) => t.interval)),
    perTrip,
  };
}

const INDEXES = [1, 2, 3, 4, 5] as const;

export function evaluatePrepared(p: Prepared, applicationDay: DayNumber): DateResult {
  const windows: Interval[] = []; // counted range of each period (clipped to residence start)
  const periods: PeriodResult[] = INDEXES.slice(0, PERIOD_COUNT).map((index) => {
    const end = addYears(applicationDay, -(index - 1));
    const start = addYears(applicationDay, -index);
    const counted: Interval = { start: Math.max(start, p.residenceStart), end };
    windows.push(counted);
    const length = Math.max(0, counted.end - counted.start);
    const absent = p.merged.reduce((sum, iv) => sum + overlapDays(iv, counted), 0);
    const daysPresent = length - absent;
    return {
      index,
      start: fromDayNumber(start),
      end: fromDayNumber(end),
      daysPresent,
      spare: daysPresent - REQUIRED_DAYS_PER_PERIOD,
    };
  });

  const total = periods.reduce((sum, r) => sum + r.daysPresent, 0);
  const lowest = Math.min(...periods.map((r) => r.daysPresent));
  const margin = Math.min(lowest - REQUIRED_DAYS_PER_PERIOD, total - REQUIRED_DAYS_TOTAL);

  const failing: DateResult['failing'] = [];
  if (lowest < REQUIRED_DAYS_PER_PERIOD) failing.push('period');
  if (total < REQUIRED_DAYS_TOTAL) failing.push('total');

  const unavailable = applicationDay < p.residenceStart || isAbsent(p.merged, applicationDay);
  const status: DateResult['status'] = unavailable
    ? 'unavailable'
    : failing.length === 0
      ? 'eligible'
      : 'ineligible';

  // A failing total is reduced by absences in any period; a failing period only by its own.
  const blameWindows = failing.includes('total')
    ? windows
    : windows.filter((_, i) => (periods[i]?.daysPresent ?? Infinity) < REQUIRED_DAYS_PER_PERIOD);
  const blamedTripIds = failing.length
    ? [
        ...new Set(
          p.perTrip
            .filter((t) => blameWindows.some((w) => overlapDays(t.interval, w) > 0))
            .map((t) => t.id),
        ),
      ]
    : [];

  return {
    date: fromDayNumber(applicationDay),
    status,
    periods,
    total,
    margin,
    failing,
    blamedTripIds,
  };
}

export function evaluate(input: Input, applicationDate: string): DateResult {
  return evaluatePrepared(prepare(input), toDayNumber(applicationDate));
}
