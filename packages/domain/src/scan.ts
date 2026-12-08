import { isOk } from './margin';
import { addYears, toDayNumber } from './calendar/dates';
import { evaluatePrepared, prepare } from './evaluate';
import type { DateResult, Input } from './model/types';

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
