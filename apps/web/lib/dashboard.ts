import { CALCULATOR_DISCLAIMER } from './links';
import {
  absentInterval,
  DEFAULT_STRICT_COUNTING,
  findWindows,
  fromDayNumber,
  nextEligible,
  overlapDays,
  PERIOD_COUNT,
  REQUIRED_DAYS_PER_PERIOD,
  REQUIRED_DAYS_TOTAL,
  toDayNumber,
  type DateResult,
  type Input,
} from '@kcp/domain';
import type { Analysis } from './analysis';
import { formatDate, plural } from './format';
import { tripIssues } from './trips';
import type { PlannerState, TripDraft } from './state';

/**
 * Presentation layer for the results dashboard. Every number here comes from `@kcp/domain`
 * (`scan`, `nextEligible`, `evaluate` via `analyze`); this file only selects, subtracts and words
 * them. It never decides whether a date qualifies.
 */

/** How far ahead `nextEligible` looks, in years. Matches `analyze`. */
export const SEARCH_YEARS = 10;
/** A shortfall of at most this many days shows amber instead of red. Presentation only. */
export const CLOSE_SHORTFALL = 30;
/** "Approaching" means the earliest date is no more than this many days away. Presentation only. */
export const APPROACHING_DAYS = 90;

export type Tone = 'ok' | 'warn' | 'bad' | 'neutral';
export type PresenceStatus = 'insufficient' | 'not-yet' | 'approaching' | 'satisfied' | 'attention';

export type TripInPeriod = {
  id: string;
  position: number;
  left: string;
  returned: string;
  planned: boolean;
  /** Days of this trip counted as absent inside the period. */
  absentDays: number;
};

export type PeriodBreakdown = {
  index: number;
  /** First day of the period (ISO). */
  start: string;
  /** Last day of the period (ISO, inclusive). */
  end: string;
  calendarDays: number;
  daysPresent: number;
  absentDays: number;
  /** Days of the period before the residence visa started; they never count. */
  beforeResidenceDays: number;
  required: number;
  /** Positive: spare days. Negative: days short. */
  spare: number;
  pass: boolean;
  tone: Tone;
  summary: string;
  trips: TripInPeriod[];
};

export type TotalBreakdown = {
  present: number;
  required: number;
  spare: number;
  /** Percentage of the requirement reached, uncapped and rounded down. */
  percent: number;
  pass: boolean;
  tone: Tone;
  summary: string;
};

export type Breakdown = {
  date: string;
  /** The engine marked this date unavailable (abroad, or before the residence start). */
  unavailable: boolean;
  periods: PeriodBreakdown[];
  total: TotalBreakdown;
  absentTotal: number;
  allPeriodsPass: boolean;
  /** Why the date does or does not meet the presence tests, in one sentence. */
  explanation: string;
};

const toneFor = (spare: number): Tone =>
  spare >= 0 ? 'ok' : -spare <= CLOSE_SHORTFALL ? 'warn' : 'bad';

/** Ties a trip to its 1-based position in the user's list, as the trip list shows it. */
const positionOf = (trips: TripDraft[], id: string) => trips.findIndex((t) => t.id === id) + 1;

/**
 * Break one engine result into the numbers the dashboard shows. `daysPresent` and the period
 * boundaries come straight from the engine; absence is derived by subtraction, and per-trip
 * figures reuse the engine's own interval helpers with the same counting setting.
 */
export function buildBreakdown(result: DateResult, input: Input, trips: TripDraft[]): Breakdown {
  const strict = input.strictCounting ?? DEFAULT_STRICT_COUNTING;
  const residence = toDayNumber(input.residenceStart);
  const periods: PeriodBreakdown[] = result.periods.map((p) => {
    const start = toDayNumber(p.start);
    const end = toDayNumber(p.end);
    const calendarDays = end - start;
    const beforeResidenceDays = Math.min(calendarDays, Math.max(0, residence - start));
    const absentDays = Math.max(0, calendarDays - beforeResidenceDays - p.daysPresent);
    const counted = { start: Math.max(start, residence), end };
    const inPeriod: TripInPeriod[] = input.trips.flatMap((t) => {
      const iv = absentInterval(t, strict);
      const days = iv ? overlapDays(iv, counted) : 0;
      return days > 0
        ? [
            {
              id: t.id,
              position: positionOf(trips, t.id),
              left: t.left,
              returned: t.returned,
              planned: t.planned === true,
              absentDays: days,
            },
          ]
        : [];
    });
    const pass = p.spare >= 0;
    return {
      index: p.index,
      start: p.start,
      end: fromDayNumber(end - 1),
      calendarDays,
      daysPresent: p.daysPresent,
      absentDays,
      beforeResidenceDays,
      required: REQUIRED_DAYS_PER_PERIOD,
      spare: p.spare,
      pass,
      tone: toneFor(p.spare),
      summary: pass
        ? `Passed with ${plural(p.spare, 'day')} to spare.`
        : `${plural(-p.spare, 'day')} short of ${REQUIRED_DAYS_PER_PERIOD}.`,
      trips: inPeriod,
    };
  });

  const spare = result.total - REQUIRED_DAYS_TOTAL;
  const total: TotalBreakdown = {
    present: result.total,
    required: REQUIRED_DAYS_TOTAL,
    spare,
    percent: Math.floor((result.total / REQUIRED_DAYS_TOTAL) * 100),
    pass: spare >= 0,
    tone: toneFor(spare),
    summary:
      spare >= 0
        ? `Total requirement reached with ${plural(spare, 'day')} to spare.`
        : `${plural(-spare, 'day')} more needed to reach ${REQUIRED_DAYS_TOTAL.toLocaleString('en-NZ')}.`,
  };

  const failing = periods.filter((p) => !p.pass);
  const allPeriodsPass = failing.length === 0;
  const parts: string[] = [];
  if (!allPeriodsPass) {
    parts.push(
      failing.length === 1
        ? `year ${failing[0]!.index} is ${plural(-failing[0]!.spare, 'day')} short of ${REQUIRED_DAYS_PER_PERIOD}`
        : `${failing.length} of ${PERIOD_COUNT} years are below ${REQUIRED_DAYS_PER_PERIOD} days (${failing
            .map((p) => `year ${p.index}`)
            .join(', ')})`,
    );
  }
  if (!total.pass) parts.push(`the five-year total is ${plural(-spare, 'day')} short`);
  const explanation =
    parts.length === 0
      ? `Every year has at least ${REQUIRED_DAYS_PER_PERIOD} days and the five-year total is at least ${REQUIRED_DAYS_TOTAL.toLocaleString('en-NZ')}.`
      : `Not met: ${parts.join(', and ')}.`;

  return {
    date: result.date,
    unavailable: result.status === 'unavailable',
    periods,
    total,
    absentTotal: periods.reduce((n, p) => n + p.absentDays, 0),
    allPeriodsPass,
    explanation,
  };
}

export type EarliestDates = {
  /** First date meeting the presence tests with no safety buffer, or null within the search range. */
  earliest: DateResult | null;
  /** First date with at least `buffer` spare days. Equals `earliest` when `buffer` is 0. */
  buffered: DateResult | null;
  buffer: number;
  /** Last day of the unbuffered window containing `earliest`, if it closes within the scanned range. */
  windowEnd: string | null;
  /** True when the window is still open at the end of the scanned range. */
  windowOpenEnded: boolean;
};

export function findEarliestDates(
  input: Input,
  analysis: Pick<Analysis, 'today' | 'results'>,
  buffer: number,
): EarliestDates {
  const earliest = nextEligible(input, analysis.today, SEARCH_YEARS, 0);
  const buffered =
    buffer > 0 ? nextEligible(input, analysis.today, SEARCH_YEARS, buffer) : earliest;
  let windowEnd: string | null = null;
  let windowOpenEnded = false;
  if (earliest) {
    const lastScanned = analysis.results[analysis.results.length - 1]?.date;
    const w = findWindows(analysis.results, 0).find(
      (x) => x.from <= earliest.date && earliest.date <= x.to,
    );
    if (w) {
      windowOpenEnded = w.to === lastScanned;
      windowEnd = w.to;
    }
  }
  return { earliest, buffered, buffer, windowEnd, windowOpenEnded };
}

export type StatusView = {
  status: PresenceStatus;
  tone: Tone;
  label: string;
  headline: string;
  detail: string;
};

export const STATUS_DISCLAIMER = `This is a planning aid, not an official assessment. Physical presence is only one citizenship requirement: other requirements, such as good character, still apply. The earliest date is an estimate based on what you entered and your counting settings. ${CALCULATOR_DISCLAIMER}`;

const daysBetween = (from: string, to: string) => toDayNumber(to) - toDayNumber(from);

export function describeStatus(args: {
  hasResidence: boolean;
  issueCount: number;
  today: DateResult | null;
  earliest: DateResult | null;
  todayIso: string;
}): StatusView {
  const { hasResidence, issueCount, today, earliest, todayIso } = args;
  if (!hasResidence || !today) {
    return {
      status: 'insufficient',
      tone: 'neutral',
      label: 'More information needed',
      headline: 'Add your residence visa start date to see your presence position.',
      detail: 'Trips are optional, but a start date is needed to count any days.',
    };
  }
  if (issueCount > 0) {
    return {
      status: 'attention',
      tone: 'warn',
      label: 'Needs attention',
      headline: `${plural(issueCount, 'trip')} need${issueCount === 1 ? 's' : ''} attention.`,
      detail:
        'Trips with missing, reversed or overlapping dates are flagged in your travel history. Incomplete or reversed trips are left out of these results until you fix them.',
    };
  }
  if (today.status === 'eligible') {
    return {
      status: 'satisfied',
      tone: 'ok',
      label: 'Presence requirements met',
      headline: 'Your presence requirements appear to be satisfied.',
      detail: `Based on the dates entered, counting back from today you meet both the annual and the five-year totals.`,
    };
  }
  if (earliest && daysBetween(todayIso, earliest.date) <= APPROACHING_DAYS) {
    return {
      status: 'approaching',
      tone: 'warn',
      label: 'Approaching the requirements',
      headline: 'You are close to meeting the presence requirements.',
      detail: `On the dates entered, the earliest date that meets them is ${plural(daysBetween(todayIso, earliest.date), 'day')} away.`,
    };
  }
  return {
    status: 'not-yet',
    tone: 'bad',
    label: 'Not yet meeting the requirements',
    headline: 'You do not yet meet the presence requirements.',
    detail: earliest
      ? 'See the earliest potential application date below.'
      : `No qualifying date was found in the next ${SEARCH_YEARS} years with these trips.`,
  };
}

export type Dashboard = {
  status: StatusView;
  /** Today's five periods, whether or not today qualifies. */
  today: Breakdown;
  /** The five periods on the earliest qualifying date, when there is one. */
  atEarliest: Breakdown | null;
  dates: EarliestDates;
  tripCount: number;
  plannedCount: number;
  issueCount: number;
  /** Trips with complete, in-order dates: the ones the engine received. */
  usedTrips: number;
};

export function buildDashboard(state: PlannerState, analysis: Analysis): Dashboard {
  const issues = tripIssues(state.trips);
  const issueCount = Object.keys(issues).length;
  const dates = findEarliestDates(analysis.input, analysis, state.settings.buffer);
  const todayResult = analysis.results[0] as DateResult;
  const filled = state.trips.filter((t) => t.left || t.returned);
  return {
    status: describeStatus({
      hasResidence: true,
      issueCount,
      today: todayResult,
      earliest: dates.earliest,
      todayIso: analysis.today,
    }),
    today: buildBreakdown(todayResult, analysis.input, state.trips),
    atEarliest: dates.earliest ? buildBreakdown(dates.earliest, analysis.input, state.trips) : null,
    dates,
    tripCount: filled.length,
    plannedCount: filled.filter((t) => t.planned).length,
    issueCount,
    usedTrips: analysis.input.trips.length,
  };
}

/** Whole days from `from` to `to`, worded for people. */
export function describeDistance(from: string, to: string): string {
  const d = daysBetween(from, to);
  if (d === 0) return 'today';
  if (d < 0) return `${plural(-d, 'day')} ago`;
  if (d < 60) return `in ${plural(d, 'day')}`;
  const months = Math.round(d / 30.44);
  return `in about ${plural(months, 'month')}`;
}

/** The "Current calculation period": five years ending on `date`. */
export function periodSpan(b: Breakdown): string {
  const first = b.periods[b.periods.length - 1];
  const last = b.periods[0];
  return first && last ? `${formatDate(first.start)} to ${formatDate(last.end)}` : '';
}
