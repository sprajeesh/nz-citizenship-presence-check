import { Button } from '@/components/Button/Button';
import { Disclosure } from '@/components/Disclosure/Disclosure';
import { SegmentedControl } from '@/components/SegmentedControl/SegmentedControl';
import { PresenceProgressIndicator } from '@/components/PresenceProgressIndicator/PresenceProgressIndicator';
import type { Breakdown, PeriodBreakdown } from '@/lib/dashboard';
import { formatDate, plural } from '@/lib/format';
import { TimelineStrip } from '@/components/TimelineStrip/TimelineStrip';
import { Panel } from '@/components/Panel/Panel';
import type { Timeline } from '@/lib/timeline';

export type Basis = 'earliest' | 'today' | 'selected';

const BASIS_LABEL: Record<Basis, string> = {
  earliest: 'Earliest date',
  today: 'Today',
  selected: 'Selected date',
};

const BASIS_HINT: Record<Basis, string> = {
  earliest: 'Count the periods back from the earliest date you could apply',
  today: 'Count the periods back from today',
  selected: 'Count the periods back from the date you selected',
};

export type AnnualPresenceBreakdownProps = {
  breakdown: Breakdown;
  basis: Basis;
  /** Which dates can be chosen. */
  available: Basis[];
  /** Trips that reduced a failing period or total on this date. */
  blamedTrips?: Array<{ id: string; label: string }>;
  onJumpToTrip?: (tripId: string) => void;
  /** Five years to the counted date, with absences as gaps. */
  timeline?: Timeline | null;
  onBasisChange: (basis: Basis) => void;
};

const status = (p: PeriodBreakdown) => (p.pass ? 'Passed' : `${plural(-p.spare, 'day')} short`);

function PeriodDetails({ p }: { p: PeriodBreakdown }) {
  return (
    <Panel className="mt-2 flex flex-col gap-2 text-sm">
      <p>
        {formatDate(p.start, 'long')} to {formatDate(p.end, 'long')} (
        {plural(p.calendarDays, 'day')}
        ).
      </p>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
        <div>
          <dt className="text-xs text-muted">Days in New Zealand</dt>
          <dd className="font-semibold tabular-nums">{p.daysPresent}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Days outside</dt>
          <dd className="font-semibold tabular-nums">{p.absentDays}</dd>
        </div>
        {p.beforeResidenceDays > 0 ? (
          <div>
            <dt className="text-xs text-muted">Before residence start</dt>
            <dd className="font-semibold tabular-nums">{p.beforeResidenceDays}</dd>
          </div>
        ) : null}
      </dl>
      {p.trips.length ? (
        <div>
          <p className="text-xs font-medium text-muted">Trips affecting this period</p>
          <ul className="mt-1 flex flex-col gap-1">
            {p.trips.map((t) => (
              <li key={t.id}>
                Trip {t.position}: {formatDate(t.left)} to {formatDate(t.returned)}
                {t.planned ? ' (planned)' : ''}: {plural(t.absentDays, 'day')} counted outside
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-muted">No trips fall in this period.</p>
      )}
      <p>
        {p.pass
          ? `Passes: ${p.daysPresent} days is at least ${p.required}, ${plural(p.spare, 'day')} to spare.`
          : `Fails: ${p.daysPresent} days is ${plural(-p.spare, 'day')} below the ${p.required} required. Each extra day in New Zealand in this period, or a trip moved out of it, closes the gap.`}
      </p>
    </Panel>
  );
}

/** Five rolling 12-month periods exactly as the engine defines them, each expandable. */
export function AnnualPresenceBreakdown({
  breakdown,
  basis,
  available,
  blamedTrips = [],
  onJumpToTrip,
  timeline,
  onBasisChange,
}: AnnualPresenceBreakdownProps) {
  const max = Math.max(...breakdown.periods.flatMap((p) => [p.daysPresent, p.required]));
  const failing = breakdown.periods.filter((p) => !p.pass).length;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          Counted to <strong className="text-text">{formatDate(breakdown.date, 'long')}</strong>
          {` (${BASIS_LABEL[basis].toLowerCase()})`}. Each period is a rolling 12 months, not a
          calendar year.
        </p>
        {available.length > 1 ? (
          <SegmentedControl
            label="Count to"
            value={basis}
            options={available.map((b) => ({
              value: b,
              label: BASIS_LABEL[b],
              hint: BASIS_HINT[b],
            }))}
            onChange={onBasisChange}
          />
        ) : null}
      </div>

      <p aria-live="polite" className="text-sm font-medium">
        {failing === 0
          ? 'All five annual requirements are met.'
          : `${failing} of 5 annual requirements not met.`}
      </p>

      <ol className="flex flex-col gap-4" aria-label="Presence by 12-month period">
        {breakdown.periods.map((p) => (
          <li key={p.index}>
            <PresenceProgressIndicator
              label={`Year ${p.index}: ${formatDate(p.start)} to ${formatDate(p.end)}`}
              value={p.daysPresent}
              required={p.required}
              tone={p.tone}
              status={status(p)}
              max={max}
            />
            <Disclosure variant="link" className="mt-1" summary={`Details for year ${p.index}`}>
              <PeriodDetails p={p} />
            </Disclosure>
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted">{breakdown.explanation}</p>
      {blamedTrips.length && onJumpToTrip ? (
        <ul aria-label="Trips reducing this result" className="flex flex-wrap gap-2">
          {blamedTrips.map((t) => (
            <li key={t.id}>
              <Button
                title="Show this trip in your travel history"
                variant="secondary"
                onClick={() => onJumpToTrip(t.id)}
              >
                Go to {t.label}
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      {timeline ? <TimelineStrip timeline={timeline} /> : null}
    </div>
  );
}
