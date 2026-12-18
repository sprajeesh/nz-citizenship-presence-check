import {
  bestDate,
  findWindows,
  fromDayNumber,
  nextEligible,
  scan,
  toDayNumber,
  type DateResult,
  type Input,
} from '@kcp/domain';
import { formatDate, plural } from './format';
import { DIA_DIFFERENCE_HEADING, DIA_DIFFERENCE_TEXT, SITE_DISCLAIMER } from './links';
import { validTrips, type PlannerState } from './state';

/** Margins below this many days show as "thin" (amber). */
export const THIN_MARGIN = 7;

export type Window = { from: string; to: string };

export type CellStatus = 'eligible' | 'thin' | 'ineligible' | 'unavailable';

export type CellModel = {
  date: string;
  status: CellStatus;
  reason?: 'abroad' | 'before-residence';
  margin: number;
  isBest: boolean;
  isToday: boolean;
  isPlanned: boolean;
  label: string;
};

export type Analysis = {
  today: string;
  results: DateResult[];
  windows: Window[];
  best: DateResult | null;
  /** The earliest window; `best` is the safest date inside it. */
  bestWindow: Window | null;
  /** When nothing qualifies in range: the first qualifying date after it, if any. */
  next: DateResult | null;
  cells: CellModel[];
  input: Input;
};

const ISO = /^\d{4}-\d{2}-\d{2}$/;

function isValidIso(s: string): boolean {
  if (!ISO.test(s)) return false;
  try {
    toDayNumber(s);
    return true;
  } catch {
    return false;
  }
}

/** True when a results summary can be shown: the residence date is a real date. */
export const hasSummary = (state: PlannerState) => isValidIso(state.residenceStart);

/** Add whole months, clamping to the end of a shorter month. */
export function addMonthsIso(iso: string, months: number): string {
  const d = new Date(toDayNumber(iso) * 86_400_000);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d.toISOString().slice(0, 10);
}

function describeCell(
  date: string,
  status: CellStatus,
  reason: CellModel['reason'],
  margin: number,
) {
  const when = formatDate(date, 'long');
  if (status === 'unavailable') {
    return `${when}, unavailable, ${reason === 'abroad' ? 'you would be abroad' : 'before residence start'}`;
  }
  if (status === 'ineligible') return `${when}, not eligible, ${plural(-margin, 'day')} short`;
  return `${when}, eligible, ${plural(margin, 'day')} to spare`;
}

/** Evaluate the visible range for the current inputs. Null until the residence date is valid. */
export function analyze(state: PlannerState, today: string): Analysis | null {
  if (!isValidIso(state.residenceStart)) return null;
  const trips = validTrips(state.trips);
  const input: Input = {
    residenceStart: state.residenceStart,
    trips,
    strictCounting: state.settings.strictCounting,
  };
  const to = addMonthsIso(today, state.settings.months);
  const results = scan(input, today, to);
  const { buffer } = state.settings;
  const windows = findWindows(results, buffer);
  // The verdict and star follow the earliest window; later windows are listed as extras.
  const bestWindow = windows[0] ?? null;
  const best = bestWindow
    ? bestDate(
        results.filter((r) => bestWindow.from <= r.date && r.date <= bestWindow.to),
        buffer,
      )
    : null;
  const next = windows.length
    ? null
    : nextEligible(input, fromDayNumber(toDayNumber(to) + 1), 10, buffer);

  const planned = trips.filter((t) => t.planned);
  const cells: CellModel[] = results.map((r) => {
    const abroad = trips.some((t) => t.left < r.date && r.date < t.returned);
    const reason =
      r.status === 'unavailable' ? (abroad ? 'abroad' : 'before-residence') : undefined;
    const status: CellStatus =
      r.status === 'eligible' ? (r.margin < THIN_MARGIN ? 'thin' : 'eligible') : r.status;
    return {
      date: r.date,
      status,
      reason,
      margin: r.margin,
      isBest: best?.date === r.date,
      isToday: r.date === today,
      isPlanned: planned.some((t) => t.left <= r.date && r.date <= t.returned),
      label: describeCell(r.date, status, reason, r.margin),
    };
  });

  return { today, results, windows, best, bestWindow, next, cells, input };
}

export type Verdict = {
  tone: 'ok' | 'warn' | 'bad';
  headline: string;
  detail?: string;
  /** Plain text for the "Copy summary" button. */
  summary: string;
};

// Same wording as the printed report (see printView.ts).
const DISCLAIMER = `${SITE_DISCLAIMER} ${DIA_DIFFERENCE_HEADING} ${DIA_DIFFERENCE_TEXT}`;

export function buildVerdict(a: Analysis): Verdict {
  const { best, bestWindow } = a;
  if (best && bestWindow) {
    const from = formatDate(bestWindow.from, sameYear(bestWindow) ? 'dayMonth' : 'short');
    const to = formatDate(bestWindow.to);
    const before = toDayNumber(best.date) - toDayNumber(bestWindow.from);
    const after = toDayNumber(bestWindow.to) - toDayNumber(best.date);
    const centred = Math.abs(before - after) <= 1 ? ', centred in the window' : '';
    const others = a.windows.length - 1;
    const headline =
      `You can apply from ${from} to ${to}. ` +
      `Safest date: ${formatDate(best.date, 'dayMonth')} (${plural(best.margin, 'day')} to spare${centred}).`;
    const detail =
      `That date is ${plural(before, 'day')} after the window opens and ${plural(after, 'day')} before it closes.` +
      (others > 0 ? ` ${plural(others, 'other window')} also shown in the calendar.` : '');
    return {
      tone: best.margin < THIN_MARGIN ? 'warn' : 'ok',
      headline,
      detail,
      summary: `${headline} ${detail} ${DISCLAIMER}`,
    };
  }
  const headline = a.next
    ? `Not eligible yet. Earliest date: ${formatDate(a.next.date)}.`
    : 'No eligible date found within the next 10 years with these trips.';
  return { tone: 'bad', headline, summary: `${headline} ${DISCLAIMER}` };
}

function sameYear(w: Window) {
  return w.from.slice(0, 4) === w.to.slice(0, 4);
}
