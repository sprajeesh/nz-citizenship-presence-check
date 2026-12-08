import { addYears, toDayNumber } from './dates';
import { evaluatePrepared, prepare } from './evaluate';
import type { DateResult, Input } from './types';

/** Evaluate every day from `from` to `to`, both inclusive. */
export function scan(input: Input, from: string, to: string): DateResult[] {
  const start = toDayNumber(from);
  const end = toDayNumber(to);
  if (end < start) throw new RangeError('`to` is before `from`');
  const prepared = prepare(input);
  const results: DateResult[] = [];
  for (let day = start; day <= end; day++) results.push(evaluatePrepared(prepared, day));
  return results;
}

const isOk = (r: DateResult, minMargin: number) => r.status === 'eligible' && r.margin >= minMargin;

/** Runs of consecutive days that are eligible with at least `minMargin` days to spare. */
export function findWindows(
  results: DateResult[],
  minMargin: number,
): Array<{ from: string; to: string }> {
  const windows: Array<{ from: string; to: string }> = [];
  let open: { from: string; to: string; last: number } | null = null;
  for (const r of results) {
    const day = toDayNumber(r.date);
    if (!isOk(r, minMargin)) {
      open = null;
    } else if (open && day === open.last + 1) {
      open.to = r.date;
      open.last = day;
    } else {
      open = { from: r.date, to: r.date, last: day };
      windows.push(open);
    }
  }
  return windows.map(({ from, to }) => ({ from, to }));
}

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

/** First eligible date on or after `from`, looking at most `maxYears` ahead. */
export function nextEligible(
  input: Input,
  from: string,
  maxYears = 10,
  minMargin = 0,
): DateResult | null {
  const start = toDayNumber(from);
  const end = addYears(start, maxYears);
  const prepared = prepare(input);
  for (let day = start; day <= end; day++) {
    const r = evaluatePrepared(prepared, day);
    if (isOk(r, minMargin)) return r;
  }
  return null;
}
