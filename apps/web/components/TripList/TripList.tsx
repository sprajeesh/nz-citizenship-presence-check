import { Plus } from 'lucide-react';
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
};

export function TripList({
  trips,
  lengths,
  issues,
  onChangeTrip,
  onDeleteTrip,
  onAddTrip,
  disableAdd,
}: TripListProps) {
  return (
    <div className="flex flex-col gap-3">
      {trips.length === 0 ? (
        <p className="text-sm text-muted">
          No trips yet. Add each time you were outside New Zealand.
        </p>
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
      <Button icon={<Plus size={16} />} onClick={onAddTrip} disabled={disableAdd}>
        Add trip
      </Button>
    </div>
  );
}
