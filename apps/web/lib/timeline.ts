import {
  absentInterval,
  addYears,
  DEFAULT_STRICT_COUNTING,
  fromDayNumber,
  mergeIntervals,
  toDayNumber,
  type Input,
  type Interval,
} from '@kcp/domain';
import { formatDate, plural } from './format';

export type Segment = {
  kind: 'present' | 'absent' | 'before-residence';
  start: string;
  /** Exclusive end. */
  end: string;
  days: number;
  /** Share of the five-year bar, 0..100. */
  widthPct: number;
};

export type Timeline = {
  from: string;
  to: string;
  segments: Segment[];
  /** Positions (0..100) of the four boundaries between the five periods. */
  boundaries: number[];
  summary: string;
};

/** The five years before `date` as one bar, with absences (and pre-residence time) as gaps. */
export function buildTimeline(input: Input, date: string): Timeline {
  const end = toDayNumber(date);
  const start = addYears(end, -5);
  const total = end - start;
  const strict = input.strictCounting ?? DEFAULT_STRICT_COUNTING;

  const gaps: Array<Interval & { kind: Segment['kind'] }> = [];
  const residence = toDayNumber(input.residenceStart);
  if (residence > start)
    gaps.push({ start, end: Math.min(residence, end), kind: 'before-residence' });
  const absences = mergeIntervals(
    input.trips.flatMap((t) => {
      const iv = absentInterval(t, strict);
      return iv ? [iv] : [];
    }),
  );
  for (const a of absences) {
    const s = Math.max(a.start, start, residence);
    const e = Math.min(a.end, end);
    if (s < e) gaps.push({ start: s, end: e, kind: 'absent' });
  }
  gaps.sort((a, b) => a.start - b.start);

  const segments: Segment[] = [];
  let cursor = start;
  const push = (kind: Segment['kind'], s: number, e: number) => {
    if (e <= s) return;
    segments.push({
      kind,
      start: fromDayNumber(s),
      end: fromDayNumber(e),
      days: e - s,
      widthPct: ((e - s) / total) * 100,
    });
  };
  for (const g of gaps) {
    push('present', cursor, g.start);
    push(g.kind, g.start, g.end);
    cursor = Math.max(cursor, g.end);
  }
  push('present', cursor, end);

  const boundaries = [4, 3, 2, 1].map((i) => ((addYears(end, -i) - start) / total) * 100);
  const abroad = segments.filter((s) => s.kind === 'absent');
  const summary =
    `Five years to ${formatDate(date, 'long')}: ` +
    (abroad.length
      ? `${plural(abroad.length, 'absence')} totalling ${plural(
          abroad.reduce((n, s) => n + s.days, 0),
          'day',
        )}.`
      : 'no absences.');
  return { from: fromDayNumber(start), to: date, segments, boundaries, summary };
}
