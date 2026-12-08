import type { Analysis, Verdict } from './analysis';
import { buildDayDetail } from './dayDetail';
import { formatDate, plural } from './format';
import { tripLength } from './trips';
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
  return {
    generated: formatDate(today, 'long'),
    residenceStart: formatDate(state.residenceStart, 'long'),
    settingsNote: `${strictCounting ? 'Strict counting (departure day absent)' : 'Departure and return days counted as present'}; safety buffer ${plural(buffer, 'day')}.`,
    trips,
    headline: verdict.headline,
    detail: verdict.detail,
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
