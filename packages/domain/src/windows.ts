import { toDayNumber } from './calendar/dates';
import { isOk } from './margin';
import type { DateResult } from './model/types';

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
