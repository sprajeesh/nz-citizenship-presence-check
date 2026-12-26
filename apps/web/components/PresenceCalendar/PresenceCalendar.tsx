import {
  ChevronLeft,
  ChevronsLeft,
  ChevronRight,
  ChevronsRight,
  PlaneLanding,
  PlaneTakeoff,
  Star,
} from 'lucide-react';
import { Button } from '@/components/Button/Button';
import { Panel } from '@/components/Panel/Panel';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';
import type { PresenceDay, PresenceMonth, TripDetail } from '@/lib/presenceCalendar';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const STRIPES =
  '[background-image:repeating-linear-gradient(45deg,transparent_0_4px,var(--border-strong)_4px_5px)]';

const KIND: Record<PresenceDay['kind'], string> = {
  present: 'bg-ok-bg',
  absent: `bg-na-bg ${STRIPES}`,
  'before-residence': 'border-dashed bg-transparent text-muted',
};

export type PresenceCalendarProps = {
  month: PresenceMonth;
  canPrev: boolean;
  canNext: boolean;
  /** Move by this many months. */
  onMove: (months: number) => void;
  selectedTripId: string | null;
  onSelectTrip: (id: string | null) => void;
  trip: TripDetail | null;
  /** Earliest potential date, shown in the legend note. */
  applicationDate: string | null;
};

export const PRESENCE_LEGEND = [
  { key: 'present', label: 'In New Zealand', swatch: KIND.present },
  { key: 'absent', label: 'Outside New Zealand', swatch: KIND.absent },
  { key: 'before-residence', label: 'Before residence start', swatch: KIND['before-residence'] },
] as const;

function Cell({
  d,
  selected,
  onSelect,
}: {
  d: PresenceDay;
  selected: boolean;
  onSelect: (id: string | null) => void;
}) {
  const classes = cn(
    'relative flex aspect-square min-h-11 w-full flex-col items-center justify-center rounded-cell border border-transparent text-sm tabular-nums',
    KIND[d.kind],
    d.today && 'ring-2 ring-text ring-offset-1 ring-offset-surface',
    d.planned && 'outline outline-2 -outline-offset-2 outline-accent',
    selected && 'border-text',
  );
  const marks = (
    <span aria-hidden="true" className="flex h-4 items-center gap-0.5">
      {d.departure ? <PlaneTakeoff size={12} /> : null}
      {d.returned ? <PlaneLanding size={12} /> : null}
      {d.application ? <Star size={12} fill="currentColor" /> : null}
    </span>
  );
  const body = (
    <>
      <span aria-hidden="true">{d.day}</span>
      {marks}
    </>
  );
  return d.tripId ? (
    <button
      type="button"
      title={`${d.label}. Select to see this trip.`}
      aria-label={d.label}
      aria-pressed={selected}
      onClick={() => onSelect(selected ? null : d.tripId)}
      className={cn(classes, 'cursor-pointer hover:border-muted')}
    >
      {body}
    </button>
  ) : (
    <div className={classes}>
      {body}
      <span className="sr-only">{d.label}</span>
    </div>
  );
}

/** Month view of presence and absence, with departure, return and application-date markers. */
export function PresenceCalendar({
  month,
  canPrev,
  canNext,
  onMove,
  selectedTripId,
  onSelectTrip,
  trip,
  applicationDate,
}: PresenceCalendarProps) {
  const cells: Array<PresenceDay | null> = [
    ...Array.from({ length: month.blanks }, () => null),
    ...month.days,
  ];
  const rows: Array<Array<PresenceDay | null>> = [];
  for (let i = 0; i < cells.length; i += 7) {
    const row = cells.slice(i, i + 7);
    while (row.length < 7) row.push(null);
    rows.push(row);
  }
  return (
    <div className="flex flex-col gap-4">
      <ul
        aria-label="Calendar legend"
        className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted"
      >
        {PRESENCE_LEGEND.map((l) => (
          <li key={l.key} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn('h-5 w-5 rounded border border-border', l.swatch)}
            />
            {l.label}
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <PlaneTakeoff size={14} aria-hidden="true" /> Departure
        </li>
        <li className="flex items-center gap-1.5">
          <PlaneLanding size={14} aria-hidden="true" /> Return
        </li>
        <li className="flex items-center gap-1.5">
          <Star size={14} fill="currentColor" aria-hidden="true" /> Earliest potential date
          {applicationDate ? ` (${formatDate(applicationDate)})` : ''}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-3 w-3 rounded-full border-2 border-accent" />{' '}
          Planned trip
        </li>
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <div className="flex gap-1">
          <Button
            title="Show the same month a year earlier"
            variant="secondary"
            aria-label="Previous year"
            disabled={!canPrev}
            onClick={() => onMove(-12)}
            icon={<ChevronsLeft size={16} />}
          />
          <Button
            title="Show the month before"
            variant="secondary"
            aria-label="Previous month"
            disabled={!canPrev}
            onClick={() => onMove(-1)}
            icon={<ChevronLeft size={16} />}
          />
        </div>
        <h3
          className="order-first w-full text-center text-base font-semibold min-[480px]:order-none min-[480px]:w-auto"
          aria-live="polite"
        >
          {month.title}
        </h3>
        <div className="flex gap-1">
          <Button
            title="Show the month after"
            variant="secondary"
            aria-label="Next month"
            disabled={!canNext}
            onClick={() => onMove(1)}
            icon={<ChevronRight size={16} />}
          />
          <Button
            title="Show the same month a year later"
            variant="secondary"
            aria-label="Next year"
            disabled={!canNext}
            onClick={() => onMove(12)}
            icon={<ChevronsRight size={16} />}
          />
        </div>
      </div>

      <table className="w-full table-fixed border-separate border-spacing-1">
        <caption className="sr-only">{month.title}: days in and outside New Zealand</caption>
        <thead>
          <tr>
            {WEEKDAYS.map((w) => (
              <th key={w} scope="col" className="pb-1 text-xs font-medium text-muted">
                {w}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((d, j) => (
                <td key={j} className="p-0 align-top">
                  {d ? (
                    <Cell
                      d={d}
                      selected={d.tripId !== null && d.tripId === selectedTripId}
                      onSelect={onSelectTrip}
                    />
                  ) : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div aria-live="polite" className="min-h-12 text-sm">
        {trip ? (
          <Panel>
            <p className="font-semibold">
              {trip.planned ? 'Planned trip' : 'Trip'}: {trip.duration}
            </p>
            <p>
              Departed {formatDate(trip.left, 'long')}, returned {formatDate(trip.returned, 'long')}
              .
            </p>
          </Panel>
        ) : (
          <p className="text-muted">Select a day inside a trip to see its dates and length.</p>
        )}
      </div>
    </div>
  );
}
