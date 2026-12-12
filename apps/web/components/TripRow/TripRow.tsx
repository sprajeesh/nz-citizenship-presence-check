import { Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/Badge/Badge';
import { Button } from '@/components/Button/Button';
import { cn } from '@/lib/cn';
import { formatDate, plural } from '@/lib/format';
import type { TripDraft } from '@/lib/state';

export type TripRowProps = {
  trip: TripDraft;
  lengthDays: number | null;
  error?: string;
  /** Highlight while this trip is being edited or deleted. */
  active?: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

/** Compact summary of one trip with edit and delete actions. */
export function TripRow({ trip, lengthDays, error, active, onEdit, onDelete }: TripRowProps) {
  const complete = Boolean(trip.left && trip.returned);
  const name = complete
    ? `${formatDate(trip.left)} to ${formatDate(trip.returned)}`
    : 'trip with missing dates';
  return (
    <li
      data-trip-id={trip.id}
      className={cn(
        'flex items-center gap-2 rounded-control border bg-surface-2 py-2 pl-3 pr-2 transition-colors duration-150',
        active ? 'border-accent ring-2 ring-accent' : error ? 'border-bad' : 'border-border',
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">
          {complete ? (
            <>
              <time dateTime={trip.left}>{formatDate(trip.left)}</time>
              <span aria-hidden="true" className="px-1.5 text-muted">
                →
              </span>
              <span className="sr-only"> to </span>
              <time dateTime={trip.returned}>{formatDate(trip.returned)}</time>
            </>
          ) : (
            'Dates missing'
          )}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          {lengthDays !== null ? <Badge>{plural(lengthDays, 'day')}</Badge> : null}
          {trip.planned ? <Badge tone="warn">Planned</Badge> : null}
        </div>
        {error ? (
          <p role="alert" className="mt-1 text-sm font-medium text-bad">
            {error}
          </p>
        ) : null}
      </div>
      <Button
        variant="ghost"
        className="w-11 px-0"
        icon={<Pencil size={16} />}
        onClick={onEdit}
        aria-label={`Edit trip ${name}`}
        title="Edit"
      />
      <Button
        variant="danger"
        className="w-11 px-0"
        icon={<Trash2 size={16} />}
        onClick={onDelete}
        aria-label={`Delete trip ${name}`}
        title="Delete"
      />
    </li>
  );
}
