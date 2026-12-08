import { toDayNumber, type DayNumber } from '../calendar/dates';
import type { Trip } from './types';

/** Half-open range of day numbers: `start` inclusive, `end` exclusive. */
export type Interval = { start: DayNumber; end: DayNumber };

export class TripError extends Error {
  constructor(
    message: string,
    readonly tripId: string,
  ) {
    super(message);
    this.name = 'TripError';
  }
}

/**
 * The days a trip makes the person absent, as a half-open interval, or null when none.
 * Throws `TripError` if the return date is before the departure date.
 */
export function absentInterval(trip: Trip, strictCounting: boolean): Interval | null {
  const left = toDayNumber(trip.left);
  const returned = toDayNumber(trip.returned);
  if (returned < left) {
    throw new TripError(`Trip ${trip.id} returns before it departs`, trip.id);
  }
  const start = strictCounting ? left : left + 1;
  return start < returned ? { start, end: returned } : null;
}

/** Merge overlapping or touching intervals into a sorted, disjoint list. */
export function mergeIntervals(intervals: Interval[]): Interval[] {
  const sorted = [...intervals].sort((a, b) => a.start - b.start || a.end - b.end);
  const out: Interval[] = [];
  for (const iv of sorted) {
    const last = out[out.length - 1];
    if (last && iv.start <= last.end) last.end = Math.max(last.end, iv.end);
    else out.push({ ...iv });
  }
  return out;
}

/** Number of days two half-open intervals share. */
export function overlapDays(a: Interval, b: Interval): number {
  return Math.max(0, Math.min(a.end, b.end) - Math.max(a.start, b.start));
}

export function isAbsent(merged: Interval[], day: DayNumber): boolean {
  return merged.some((iv) => day >= iv.start && day < iv.end);
}
