import { addYears, fromDayNumber, isAbsent, prepare, toDayNumber, type Input } from '@kcp/domain';
import { formatDate, plural } from './format';
import { weekdayIndex } from './calendar';

/**
 * Month grids showing where the user was. Whether a day is absent comes from the engine's own
 * `prepare`/`isAbsent`, so the calendar always agrees with the counts on the dashboard.
 */

export type PresenceKind = 'present' | 'absent' | 'before-residence';

export type PresenceDay = {
  date: string;
  day: number;
  kind: PresenceKind;
  departure: boolean;
  returned: boolean;
  application: boolean;
  today: boolean;
  /** A recorded trip covering this day, from departure to return inclusive. */
  tripId: string | null;
  planned: boolean;
  label: string;
};

export type PresenceMonth = {
  key: string;
  title: string;
  blanks: number;
  days: PresenceDay[];
};

export type PresenceRange = { first: string; last: string };

export const monthKey = (iso: string) => iso.slice(0, 7);

export function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split('-').map(Number) as [number, number];
  const idx = y * 12 + (m - 1) + delta;
  return `${Math.floor(idx / 12)}-${String((idx % 12) + 1).padStart(2, '0')}`;
}

/** Months worth showing: from the start of the five-year window (or residence) to the date. */
export function calendarRange(input: Input, focusDate: string, today: string): PresenceRange {
  const fiveBack = fromDayNumber(addYears(toDayNumber(focusDate), -5));
  const start = fiveBack > input.residenceStart ? fiveBack : input.residenceStart;
  const lastTrip = input.trips.reduce((m, t) => (t.returned > m ? t.returned : m), today);
  const last = focusDate > lastTrip ? focusDate : lastTrip;
  // A residence start in the future would put `first` after `last`; keep the range ordered.
  return {
    first: monthKey(start) < monthKey(last) ? monthKey(start) : monthKey(last),
    last: monthKey(last),
  };
}

export function clampMonth(key: string, range: PresenceRange): string {
  return key < range.first ? range.first : key > range.last ? range.last : key;
}

export function buildPresenceMonth(
  input: Input,
  key: string,
  marks: { application: string | null; today: string },
): PresenceMonth {
  const prepared = prepare(input);
  const firstDay = toDayNumber(`${key}-01`);
  const next = toDayNumber(`${shiftMonth(key, 1)}-01`);
  const days: PresenceDay[] = [];
  for (let d = firstDay; d < next; d++) {
    const date = fromDayNumber(d);
    const kind: PresenceKind =
      d < prepared.residenceStart
        ? 'before-residence'
        : isAbsent(prepared.merged, d)
          ? 'absent'
          : 'present';
    const trip = input.trips.find((t) => t.left <= date && date <= t.returned) ?? null;
    const departure = input.trips.some((t) => t.left === date);
    const returned = input.trips.some((t) => t.returned === date);
    const application = marks.application === date;
    const parts = [
      formatDate(date, 'long'),
      kind === 'absent'
        ? 'outside New Zealand'
        : kind === 'before-residence'
          ? 'before residence start'
          : 'in New Zealand',
    ];
    if (departure) parts.push('departure day');
    if (returned) parts.push('return day');
    if (application) parts.push('earliest potential application date');
    if (date === marks.today) parts.push('today');
    days.push({
      date,
      day: d - firstDay + 1,
      kind,
      departure,
      returned,
      application,
      today: date === marks.today,
      tripId: trip?.id ?? null,
      planned: trip?.planned === true,
      label: parts.join(', '),
    });
  }
  return {
    key,
    title: formatDate(`${key}-01`, 'month'),
    blanks: weekdayIndex(`${key}-01`),
    days,
  };
}

export type TripDetail = {
  id: string;
  left: string;
  returned: string;
  planned: boolean;
  duration: string;
  summary: string;
};

export function describeTrip(input: Input, id: string): TripDetail | null {
  const t = input.trips.find((x) => x.id === id);
  if (!t) return null;
  const nights = toDayNumber(t.returned) - toDayNumber(t.left);
  return {
    id,
    left: t.left,
    returned: t.returned,
    planned: t.planned === true,
    duration: plural(nights, 'day'),
    summary: `${formatDate(t.left, 'long')} to ${formatDate(t.returned, 'long')}, ${plural(nights, 'day')} between departure and return.`,
  };
}
