import { ClipboardPaste, Plane, Plus } from 'lucide-react';
import { Button } from '@/components/Button/Button';
import { TripRow } from '@/components/TripRow/TripRow';
import { plural } from '@/lib/format';
import type { TripDraft } from '@/lib/state';
import type { TripSummary } from '@/lib/trips';

export type TripListProps = {
  /** Already in display order. */
  trips: TripDraft[];
  lengths: Record<string, number | null>;
  issues: Record<string, string>;
  summary: TripSummary;
  /** Trip currently being edited or deleted. */
  activeId?: string | null;
  onEditTrip: (id: string) => void;
  onDeleteTrip: (id: string) => void;
  onAddTrip: () => void;
  onImport: () => void;
  disableAdd?: boolean;
};

/** Travel history: summary, actions and a compact row per trip, or a helpful empty state. */
export function TripList({
  trips,
  lengths,
  issues,
  summary,
  activeId,
  onEditTrip,
  onDeleteTrip,
  onAddTrip,
  onImport,
  disableAdd,
}: TripListProps) {
  if (trips.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-control border border-dashed border-border-strong px-4 py-8 text-center">
        <span aria-hidden="true" className="text-muted">
          <Plane size={28} />
        </span>
        <p className="font-medium">No trips yet</p>
        <p className="max-w-xs text-sm text-muted">
          Add each time you were outside New Zealand, including trips you are planning. Already have
          a list? Import it instead.
        </p>
        <div className="mt-1 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button
            title={
              disableAdd
                ? 'You have reached the trip limit'
                : 'Enter the dates of a past or planned trip'
            }
            variant="primary"
            icon={<Plus size={16} />}
            onClick={onAddTrip}
            disabled={disableAdd}
          >
            Add your first trip
          </Button>
          <Button
            title="Paste a list of trip dates"
            icon={<ClipboardPaste size={16} />}
            onClick={onImport}
          >
            Import trips
          </Button>
        </div>
      </div>
    );
  }

  const parts = [
    plural(summary.count, 'trip'),
    `${plural(summary.totalDays, 'day')} away`,
    summary.planned > 0 ? `${summary.planned} planned` : null,
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row-reverse [&>*]:sm:flex-1">
        <Button
          title={
            disableAdd
              ? 'You have reached the trip limit'
              : 'Enter the dates of a past or planned trip'
          }
          variant="primary"
          icon={<Plus size={16} />}
          onClick={onAddTrip}
          disabled={disableAdd}
        >
          Add trip
        </Button>
        <Button
          title={disableAdd ? 'You have reached the trip limit' : 'Paste a list of trip dates'}
          icon={<ClipboardPaste size={16} />}
          onClick={onImport}
          disabled={disableAdd}
        >
          Import trips
        </Button>
      </div>
      <p className="text-sm text-muted">{parts.join(' · ')}</p>
      <ul aria-label="Trips, earliest first" className="flex flex-col gap-2">
        {trips.map((trip) => (
          <TripRow
            key={trip.id}
            trip={trip}
            lengthDays={lengths[trip.id] ?? null}
            error={issues[trip.id]}
            active={activeId === trip.id}
            onEdit={() => onEditTrip(trip.id)}
            onDelete={() => onDeleteTrip(trip.id)}
          />
        ))}
      </ul>
      {disableAdd ? (
        <p className="text-sm text-muted">You have reached the maximum number of trips.</p>
      ) : null}
    </div>
  );
}
