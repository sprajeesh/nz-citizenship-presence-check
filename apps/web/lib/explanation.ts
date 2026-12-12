import { REQUIRED_DAYS_PER_PERIOD, REQUIRED_DAYS_TOTAL } from '@kcp/domain';
import type { Analysis } from './analysis';
import { SEARCH_YEARS, type Dashboard } from './dashboard';
import { formatDate, plural } from './format';
import { tripLength } from './trips';
import type { PlannerState } from './state';

export type ExplanationTrip = {
  position: number;
  text: string;
  planned: boolean;
  included: boolean;
};

export type Explanation = {
  /** Plain-English paragraphs, in reading order. */
  steps: Array<{ id: string; title: string; body: string }>;
  trips: ExplanationTrip[];
};

/** Plain-language account of how the dashboard numbers were produced. Words only; no maths. */
export function buildExplanation(
  state: PlannerState,
  analysis: Analysis,
  dash: Dashboard,
): Explanation {
  const { strictCounting, buffer } = state.settings;
  const basis = dash.atEarliest ?? dash.today;
  const basisLabel = dash.atEarliest
    ? `your earliest potential date (${formatDate(basis.date, 'long')})`
    : `today (${formatDate(basis.date, 'long')})`;
  const used = new Set(analysis.input.trips.map((t) => t.id));

  const trips: ExplanationTrip[] = state.trips.flatMap((t, i) =>
    t.left || t.returned
      ? [
          {
            position: i + 1,
            text:
              t.left && t.returned
                ? `${formatDate(t.left)} to ${formatDate(t.returned)}${tripLength(t) !== null ? ` (${plural(tripLength(t)!, 'day')})` : ''}`
                : 'Incomplete dates',
            planned: t.planned,
            included: used.has(t.id),
          },
        ]
      : [],
  );

  const steps = [
    {
      id: 'residence',
      title: 'Where counting starts',
      body: `Your residence visa started on ${formatDate(state.residenceStart, 'long')}. Days before that date are never counted, even if you were in New Zealand.`,
    },
    {
      id: 'periods',
      title: 'The five 12-month periods',
      body: `Counting back from an application date, the planner looks at five 12-month periods in a row: the year before the date, the year before that, and so on. These are rolling years ending on the application date, not calendar years. For ${basisLabel}, they run from ${formatDate(basis.periods[basis.periods.length - 1]!.start, 'long')} to ${formatDate(basis.periods[0]!.end, 'long')}.`,
    },
    {
      id: 'tests',
      title: 'What is tested',
      body: `Each of the five periods needs at least ${REQUIRED_DAYS_PER_PERIOD} days in New Zealand, and the five periods together need at least ${REQUIRED_DAYS_TOTAL.toLocaleString('en-NZ')}. Both tests must pass: a big total does not make up for one short year. For ${basisLabel}, you have ${plural(basis.total.present, 'day')} in total and ${basis.allPeriodsPass ? 'every year passes' : `${basis.periods.filter((p) => !p.pass).length} of 5 years fall short`}.`,
    },
    {
      id: 'counting',
      title: 'How days are counted',
      body: strictCounting
        ? 'Strict counting is on: the day you leave counts as a day outside New Zealand, and the day you return counts as a day inside. Strict counting can only reduce your days.'
        : 'Strict counting is off: both the day you leave and the day you return count as days in New Zealand. Only the days in between count as outside. Immigration New Zealand has not fully published how it treats these edge days, so you can switch this in the settings.',
    },
    {
      id: 'earliest',
      title: 'How the earliest date was found',
      body: dash.dates.earliest
        ? `The planner checks each day from today onward (up to ${SEARCH_YEARS} years) and picks the first day on which both tests pass. That day is ${formatDate(dash.dates.earliest.date, 'long')}. It is based only on the trips entered here${dash.plannedCount ? `, including ${plural(dash.plannedCount, 'planned trip')}` : ''}.`
        : `The planner checks each day from today onward for up to ${SEARCH_YEARS} years and found no day on which both tests pass with the trips entered, so no date is shown.`,
    },
    {
      id: 'buffer',
      title: 'Safety buffer',
      body:
        buffer > 0
          ? `Your safety buffer is ${plural(buffer, 'day')}. The buffered date is the first day on which you would have at least that many spare days beyond the tightest test. This is your own cushion for uncertainty, not an official requirement.`
          : 'No safety buffer is set, so the earliest potential date is the first day with zero or more days to spare. You can add a buffer in the settings to see a more cautious date.',
    },
  ];
  return { steps, trips };
}
