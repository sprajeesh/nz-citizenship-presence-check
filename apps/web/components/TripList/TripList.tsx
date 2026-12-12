import { Plane, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/Button/Button';
import { TripRow, type TripRowProps } from '@/components/TripRow/TripRow';
import type { TripDraft } from '@/lib/state';

export type TripListProps = {
  trips: TripDraft[];
  lengths: Record<string, number | null>;
  issues: Record<string, string>;
  onChangeTrip: (id: string, patch: Parameters<TripRowProps['onChange']>[0]) => void;
  onDeleteTrip: (id: string) => void;
  onAddTrip: () => void;
  disableAdd?: boolean;
  /** Secondary actions shown beside Add trip, e.g. paste. */
  extraActions?: ReactNode;
};

export function TripList({
  trips,
  lengths,
  issues,
  onChangeTrip,
  onDeleteTrip,
  onAddTrip,
  disableAdd,
  extraActions,
}: TripListProps) {
  return (
    <div className="flex flex-col gap-4">
      {trips.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-control border border-dashed border-border-strong px-4 py-8 text-center">
          <span aria-hidden="true" className="text-muted">
            <Plane size={28} />
          </span>
          <p className="font-medium">No trips yet</p>
          <p className="max-w-xs text-sm text-muted">
            Add each time you were outside New Zealand, including trips you are planning.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {trips.map((trip, i) => (
            <TripRow
              key={trip.id}
              trip={trip}
              position={i + 1}
              lengthDays={lengths[trip.id] ?? null}
              error={issues[trip.id]}
              onChange={(patch) => onChangeTrip(trip.id, patch)}
              onDelete={() => onDeleteTrip(trip.id)}
            />
          ))}
        </ul>
      )}
      <div className="flex flex-col gap-2 sm:flex-row [&>*]:sm:flex-1">
        <Button
          variant="primary"
          icon={<Plus size={16} />}
          onClick={onAddTrip}
          disabled={disableAdd}
        >
          Add trip
        </Button>
        {extraActions}
      </div>
    </div>
  );
}
