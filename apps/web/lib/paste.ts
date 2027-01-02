import { MAX_DATE, MIN_DATE, toDayNumber } from '@kcp/domain';

export type ParsedRow = {
  /** 1-based line number in the pasted text. */
  line: number;
  raw: string;
  left?: string;
  returned?: string;
  error?: string;
};

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

function iso(y: number, m: number, d: number): string | null {
  const s = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  try {
    toDayNumber(s);
    // A year outside this range is a typo, not a date to calculate with.
    return s >= MIN_DATE && s <= MAX_DATE ? s : null;
  } catch {
    return null;
  }
}

/**
 * Parse one date. Accepts `2022-03-12`, day-first `12-03-2022` / `12/03/2022` / `12.03.2022`
 * (New Zealand order) and `12 Mar 2022` / `12 March 2022`.
 */
export function parseDate(input: string): string | null {
  const s = input.trim();
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m) return iso(Number(m[1]), Number(m[2]), Number(m[3]));
  m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s);
  if (m) return iso(Number(m[3]), Number(m[2]), Number(m[1]));
  m = /^(\d{1,2})\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/.exec(s);
  if (m) {
    const month = MONTHS.indexOf((m[2] ?? '').slice(0, 3).toLowerCase()) + 1;
    return month ? iso(Number(m[3]), month, Number(m[1])) : null;
  }
  return null;
}

const SEPARATORS: Array<string | RegExp> = ['\t', ';', /\s+to\s+/i, '→', '–', /\s+-\s+/, ','];

function splitPair(line: string): [string, string] | null {
  for (const sep of SEPARATORS) {
    const parts = line.split(sep).map((p) => p.trim());
    if (parts.length === 2 && parts[0] && parts[1]) return [parts[0], parts[1]];
  }
  return null;
}

/** Parse pasted lines or CSV into trip rows, reporting a problem per bad row. */
export function parseTrips(text: string): ParsedRow[] {
  const rows: ParsedRow[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = i + 1;
    if (!raw.trim()) return;
    const pair = splitPair(raw);
    if (!pair) {
      if (rows.length === 0 && /[a-z]/i.test(raw) && !/\d/.test(raw)) return; // header row
      rows.push({ line, raw, error: 'Expected two dates, e.g. "12 Mar 2022, 21 May 2022".' });
      return;
    }
    const left = parseDate(pair[0]);
    const returned = parseDate(pair[1]);
    if (!left && !returned && rows.length === 0 && !/\d/.test(pair.join(''))) return; // header row
    if (!left || !returned) {
      rows.push({ line, raw, error: `Could not read the ${!left ? 'first' : 'second'} date.` });
    } else if (returned < left) {
      rows.push({ line, raw, left, returned, error: 'Return date is before the departure date.' });
    } else {
      rows.push({ line, raw, left, returned });
    }
  });
  return rows;
}
