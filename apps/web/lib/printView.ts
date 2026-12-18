import type { Analysis, Verdict } from './analysis';
import { periodSpan, type Dashboard } from './dashboard';
import { buildDayDetail } from './dayDetail';
import { formatDate, plural } from './format';
import { tripLength } from './trips';
import {
  DIA_DIFFERENCE_HEADING,
  DIA_DIFFERENCE_TEXT,
  GOVT_NZ_PRESENCE_URL,
  SITE_DISCLAIMER,
} from './links';
import type { PlannerState } from './state';

export type PrintView = {
  generated: string;
  residenceStart: string;
  settingsNote: string;
  trips: Array<{
    position: number;
    left: string;
    returned: string;
    days: string;
    planned: boolean;
  }>;
  headline: string;
  detail?: string;
  /** Earliest potential date and the five-period breakdown counted to it (or to today). */
  presence: {
    earliest: string | null;
    buffered: string | null;
    countedTo: string;
    status: string;
    span: string;
    periods: Array<{ index: number; range: string; days: number; spare: number; result: string }>;
    total: number;
    totalRequired: number;
    totalSpare: number;
    absentTotal: number;
  };
  disclaimer: string;
  diaDifference: string;
  officialUrl: string;
  /** Period table for the safest date, when there is one. */
  bestDate: null | {
    date: string;
    periods: Array<{ index: number; range: string; days: number; spare: number }>;
    total: number;
  };
};

export function buildPrintView(
  state: PlannerState,
  analysis: Analysis,
  verdict: Verdict,
  today: string,
  dash: Dashboard,
): PrintView {
  const trips = state.trips.flatMap((t, i) =>
    t.left && t.returned
      ? [
          {
            position: i + 1,
            left: formatDate(t.left),
            returned: formatDate(t.returned),
            days: plural(tripLength(t) ?? 0, 'day'),
            planned: t.planned,
          },
        ]
      : [],
  );
  const best = analysis.best;
  const view = best ? buildDayDetail(best, state.trips) : null;
  const { strictCounting, buffer } = state.settings;
  const basis = dash.atEarliest ?? dash.today;
  return {
    generated: formatDate(today, 'long'),
    residenceStart: formatDate(state.residenceStart, 'long'),
    settingsNote: `${strictCounting ? 'Strict counting (departure day absent)' : 'Departure and return days counted as present'}; safety buffer ${plural(buffer, 'day')}.`,
    trips,
    headline: verdict.headline,
    detail: verdict.detail,
    presence: {
      earliest: dash.dates.earliest ? formatDate(dash.dates.earliest.date, 'long') : null,
      buffered:
        buffer > 0 && dash.dates.buffered ? formatDate(dash.dates.buffered.date, 'long') : null,
      countedTo: `${formatDate(basis.date, 'long')}${dash.atEarliest ? ' (earliest potential date)' : ' (today)'}`,
      status: dash.status.headline,
      span: periodSpan(basis),
      periods: basis.periods.map((p) => ({
        index: p.index,
        range: `${formatDate(p.start)} to ${formatDate(p.end)}`,
        days: p.daysPresent,
        spare: p.spare,
        result: p.pass ? 'Passed' : `${plural(-p.spare, 'day')} short`,
      })),
      total: basis.total.present,
      totalRequired: basis.total.required,
      totalSpare: basis.total.spare,
      absentTotal: basis.absentTotal,
    },
    disclaimer: SITE_DISCLAIMER,
    diaDifference: `${DIA_DIFFERENCE_HEADING} ${DIA_DIFFERENCE_TEXT}`,
    officialUrl: GOVT_NZ_PRESENCE_URL,
    bestDate:
      best && view
        ? {
            date: formatDate(best.date, 'long'),
            periods: view.periods.map((p) => ({
              index: p.index,
              range: p.range,
              days: p.daysPresent,
              spare: p.spare,
            })),
            total: view.total.value,
          }
        : null,
  };
}
