/**
 * Calendar helpers. Every date is an integer UTC day number (days since 1970-01-01).
 * No local time and no time-zone-dependent arithmetic: ISO `YYYY-MM-DD` strings are parsed and
 * formatted only at the edges.
 */
export type DayNumber = number;

const MS_PER_DAY = 86_400_000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function utcMs(year: number, monthIndex: number, day: number): number {
  const d = new Date(0);
  d.setUTCFullYear(year, monthIndex, day);
  return d.getTime();
}

/** Parse a strict ISO date (`YYYY-MM-DD`). Throws `RangeError` for malformed or impossible dates. */
export function toDayNumber(iso: string): DayNumber {
  const m = ISO_DATE.exec(iso);
  if (!m) throw new RangeError(`Invalid ISO date: "${iso}"`);
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const ms = utcMs(year, month - 1, day);
  const check = new Date(ms);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new RangeError(`Invalid calendar date: "${iso}"`);
  }
  return Math.round(ms / MS_PER_DAY);
}

/** Format a day number as ISO `YYYY-MM-DD`. */
export function fromDayNumber(n: DayNumber): string {
  return new Date(n * MS_PER_DAY).toISOString().slice(0, 10);
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Add (or subtract) whole years. 29 February in a non-leap target year becomes 28 February.
 */
export function addYears(n: DayNumber, years: number): DayNumber {
  const d = new Date(n * MS_PER_DAY);
  const month = d.getUTCMonth();
  let day = d.getUTCDate();
  const year = d.getUTCFullYear() + years;
  if (month === 1 && day === 29 && !isLeapYear(year)) day = 28;
  return Math.round(utcMs(year, month, day) / MS_PER_DAY);
}
