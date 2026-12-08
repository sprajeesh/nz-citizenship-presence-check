import { toDayNumber } from '@kcp/domain';
import type { TripDraft } from './state';

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Days between leaving and returning, or null while a date is missing/reversed. */
export function tripLength(trip: Pick<TripDraft, 'left' | 'returned'>): number | null {
  if (!ISO.test(trip.left) || !ISO.test(trip.returned)) return null;
  const days = toDayNumber(trip.returned) - toDayNumber(trip.left);
  return days >= 0 ? days : null;
}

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
