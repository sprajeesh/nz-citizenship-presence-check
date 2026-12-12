import { Button } from '@/components/Button/Button';
import { PresenceProgressIndicator } from '@/components/PresenceProgressIndicator/PresenceProgressIndicator';
import { cn } from '@/lib/cn';
import type { Breakdown, PeriodBreakdown } from '@/lib/dashboard';
import { formatDate, plural } from '@/lib/format';
import { TimelineStrip } from '@/components/TimelineStrip/TimelineStrip';
import type { Timeline } from '@/lib/timeline';

export type Basis = 'earliest' | 'today' | 'selected';

const BASIS_LABEL: Record<Basis, string> = {
  earliest: 'Earliest date',
  today: 'Today',
  selected: 'Selected date',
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
    <div className="mt-2 flex flex-col gap-2 rounded-control bg-surface-2 p-3 text-sm">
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
    </div>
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
          <div
            role="group"
            aria-label="Count to"
            className="flex gap-1 rounded-control bg-surface-2 p-1"
          >
            {available.map((b) => (
              <button
                key={b}
                type="button"
                aria-pressed={basis === b}
                onClick={() => onBasisChange(b)}
                className={cn(
                  'min-h-control rounded-control px-3 text-sm font-semibold transition-colors',
                  basis === b ? 'bg-accent text-accent-contrast' : 'text-text hover:bg-border',
                )}
              >
                {BASIS_LABEL[b]}
              </button>
            ))}
          </div>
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
            <details className="group mt-1">
              <summary className="inline-flex min-h-control cursor-pointer items-center text-sm font-medium text-accent underline-offset-4 hover:underline">
                Details for year {p.index}
              </summary>
              <PeriodDetails p={p} />
            </details>
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted">{breakdown.explanation}</p>
      {blamedTrips.length && onJumpToTrip ? (
        <ul aria-label="Trips reducing this result" className="flex flex-wrap gap-2">
          {blamedTrips.map((t) => (
            <li key={t.id}>
              <Button variant="secondary" onClick={() => onJumpToTrip(t.id)}>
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
