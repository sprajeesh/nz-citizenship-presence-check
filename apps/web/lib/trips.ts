import { toDayNumber } from '@kcp/domain';
import { formatDate } from './format';
import type { TripDraft } from './state';

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Days between leaving and returning, or null while a date is missing/reversed. */
export function tripLength(trip: Pick<TripDraft, 'left' | 'returned'>): number | null {
  if (!ISO.test(trip.left) || !ISO.test(trip.returned)) return null;
  const days = toDayNumber(trip.returned) - toDayNumber(trip.left);
  return days >= 0 ? days : null;
}

/** A trip can be marked planned only if it ends today or later. `today` is an argument to stay testable. */
export const canBePlanned = (returned: string, today: string) =>
  ISO.test(returned) && returned >= today;

/** Both dates are today or later, so the whole trip is still ahead. */
export const isFutureTrip = (left: string, returned: string, today: string) =>
  ISO.test(left) && left >= today && canBePlanned(returned, today);

/** Inline problems per trip id: missing dates, reversed dates, overlaps. */
export function tripIssues(trips: TripDraft[]): Record<string, string> {
  const issues: Record<string, string> = {};
  const complete = trips.filter((t) => ISO.test(t.left) && ISO.test(t.returned));
  for (const t of trips) {
    if (!t.left && !t.returned) continue; // brand-new empty row
    if (!ISO.test(t.left) || !ISO.test(t.returned)) issues[t.id] = 'Enter both dates.';
    else if (t.returned < t.left) issues[t.id] = 'Return date is before the departure date.';
  }
  const sound = complete.filter((t) => !issues[t.id]);
  for (const a of sound) {
    if (sound.some((b) => b.id !== a.id && a.left < b.returned && b.left < a.returned)) {
      issues[a.id] = 'Overlaps another trip.';
    }
  }
  return issues;
}

type Dates = Pick<TripDraft, 'left' | 'returned'>;
const isComplete = (t: Dates) => ISO.test(t.left) && ISO.test(t.returned) && t.returned >= t.left;

/** Chronological order for display; trips with missing dates go last. Does not touch state order. */
export function sortTrips(trips: TripDraft[]): TripDraft[] {
  return [...trips].sort((a, b) => {
    const ka = isComplete(a) ? a.left : '9999-99-99';
    const kb = isComplete(b) ? b.left : '9999-99-99';
    return ka === kb ? a.returned.localeCompare(b.returned) : ka.localeCompare(kb);
  });
}

export type TripConflict = { kind: 'duplicate' | 'overlap'; with: TripDraft };

/**
 * The first existing trip a candidate duplicates, or else overlaps. Uses the same overlap test as
 * `tripIssues`: trips that only touch (return day = next departure day) do not overlap.
 */
export function findConflict(candidate: Dates, others: TripDraft[]): TripConflict | null {
  if (!isComplete(candidate)) return null;
  const sound = others.filter(isComplete);
  const same = sound.find((o) => o.left === candidate.left && o.returned === candidate.returned);
  if (same) return { kind: 'duplicate', with: same };
  const over = sound.find((o) => candidate.left < o.returned && o.left < candidate.returned);
  return over ? { kind: 'overlap', with: over } : null;
}

export type TripSummary = { count: number; totalDays: number; planned: number };

/** Headline numbers for the travel history; only complete, in-order trips add to the days. */
export function summarizeTrips(trips: TripDraft[]): TripSummary {
  return {
    count: trips.length,
    totalDays: trips.reduce((sum, t) => sum + (tripLength(t) ?? 0), 0),
    planned: trips.filter((t) => t.planned).length,
  };
}

export type TripValidation = {
  left?: string;
  returned?: string;
  /** Duplicate or overlap, naming the other trip's dates. Blocks saving. */
  conflict?: string;
  /** Does not block saving. */
  warning?: string;
};

export const describeTrip = (t: Dates) => `${formatDate(t.left)} to ${formatDate(t.returned)}`;

/** Everything wrong with one trip being added or edited. `others` excludes the trip itself. */
export function validateTrip(
  input: Dates,
  others: TripDraft[],
  residenceStart: string,
): TripValidation {
  const out: TripValidation = {};
  if (!ISO.test(input.left)) out.left = 'Enter the departure date.';
  if (!ISO.test(input.returned)) out.returned = 'Enter the return date.';
  if (out.left || out.returned) return out;
  if (input.returned < input.left) {
    out.returned = 'The return date cannot be before the departure date.';
    return out;
  }
  const conflict = findConflict(input, others);
  if (conflict) {
    const other = describeTrip(conflict.with);
    out.conflict =
      conflict.kind === 'duplicate'
        ? `You already have this trip (${other}).`
        : `These dates overlap your trip from ${other}. Change the dates so the trips do not overlap.`;
  }
  if (ISO.test(residenceStart) && input.returned < residenceStart) {
    out.warning = `This trip ended before your residence visa started (${formatDate(residenceStart)}), so it does not change your count.`;
  }
  return out;
}

export const hasBlockingIssue = (v: TripValidation) => Boolean(v.left || v.returned || v.conflict);
