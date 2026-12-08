import { toDayNumber } from './calendar/dates';
import { isOk } from './margin';
import type { DateResult } from './model/types';

/**
 * The eligible date with the highest margin. Among ties, the middle date of the longest run of
 * consecutive tied dates (the earliest such run if several are equally long), which keeps the
 * choice away from both edges of the window.
 */
export function bestDate(results: DateResult[], minMargin: number): DateResult | null {
  const ok = results.filter((r) => isOk(r, minMargin));
  if (ok.length === 0) return null;
  const top = Math.max(...ok.map((r) => r.margin));
  const runs: DateResult[][] = [];
  let lastDay = Number.NEGATIVE_INFINITY;
  for (const r of ok) {
    if (r.margin !== top) continue;
    const day = toDayNumber(r.date);
    if (day === lastDay + 1 && runs.length) runs[runs.length - 1]?.push(r);
    else runs.push([r]);
    lastDay = day;
  }
  const longest = runs.reduce((a, b) => (b.length > a.length ? b : a));
  return longest[Math.floor((longest.length - 1) / 2)] ?? null;
}
