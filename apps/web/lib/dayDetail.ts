import {
  REQUIRED_DAYS_PER_PERIOD,
  REQUIRED_DAYS_TOTAL,
  toDayNumber,
  fromDayNumber,
  type DateResult,
} from '@kcp/domain';
import { formatDate, plural } from './format';
import type { TripDraft } from './state';

export type PeriodView = {
  index: number;
  range: string;
  daysPresent: number;
  spare: number;
  /** 0..1 share of the period's calendar days spent in New Zealand. */
  fill: number;
  /** 0..1 position of the 240-day line. */
  threshold: number;
  pass: boolean;
};

export type DayDetailView = {
  title: string;
  statusText: string;
  periods: PeriodView[];
  total: { value: number; required: number; fill: number; threshold: number; pass: boolean };
  /** Present only for an ineligible date. */
  why: string | null;
  blamedTrips: Array<{ id: string; label: string }>;
};

const tripLabel = (t: TripDraft, position: number) =>
  `Trip ${position} (${formatDate(t.left, 'dayMonth')} to ${formatDate(t.returned)})`;

export function buildDayDetail(result: DateResult, trips: TripDraft[]): DayDetailView {
  const lengths = result.periods.map((p) => toDayNumber(p.end) - toDayNumber(p.start));
  const periods: PeriodView[] = result.periods.map((p, i) => {
    const length = lengths[i] ?? 365;
    return {
      index: p.index,
      range: `${formatDate(p.start)} to ${formatDate(fromDayNumber(toDayNumber(p.end) - 1))}`,
      daysPresent: p.daysPresent,
      spare: p.spare,
      fill: length ? Math.min(1, p.daysPresent / length) : 0,
      threshold: length ? Math.min(1, REQUIRED_DAYS_PER_PERIOD / length) : 1,
      pass: p.spare >= 0,
    };
  });
  const totalLength = lengths.reduce((a, b) => a + b, 0);
  const total = {
    value: result.total,
    required: REQUIRED_DAYS_TOTAL,
    fill: totalLength ? Math.min(1, result.total / totalLength) : 0,
    threshold: totalLength ? Math.min(1, REQUIRED_DAYS_TOTAL / totalLength) : 1,
    pass: result.total >= REQUIRED_DAYS_TOTAL,
  };

  let statusText: string;
  if (result.status === 'unavailable')
    statusText = 'Unavailable: you would be abroad or not yet a resident.';
  else if (result.status === 'eligible')
    statusText = `Eligible, ${plural(result.margin, 'day')} to spare.`;
  else statusText = `Not eligible, ${plural(-result.margin, 'day')} short.`;

  let why: string | null = null;
  if (result.status === 'ineligible') {
    const parts: string[] = [];
    for (const p of periods.filter((x) => !x.pass)) {
      parts.push(
        `period ${p.index} has ${p.daysPresent} days, ${plural(-p.spare, 'day')} short of ${REQUIRED_DAYS_PER_PERIOD}`,
      );
    }
    if (!total.pass) {
      parts.push(
        `the total is ${total.value} days, ${plural(total.required - total.value, 'day')} short of ${total.required}`,
      );
    }
    why = `Why this date fails: ${parts.join('; ')}.`;
  }

  const blamedTrips = result.blamedTripIds.flatMap((id) => {
    const i = trips.findIndex((t) => t.id === id);
    const trip = trips[i];
    return trip ? [{ id, label: tripLabel(trip, i + 1) }] : [];
  });

  return { title: formatDate(result.date, 'long'), statusText, periods, total, why, blamedTrips };
}
