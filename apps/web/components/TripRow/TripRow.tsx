import { Trash2 } from 'lucide-react';
import { Badge } from '@/components/Badge/Badge';
import { Button } from '@/components/Button/Button';
import { DateField } from '@/components/DateField/DateField';
import { Toggle } from '@/components/Toggle/Toggle';
import { plural } from '@/lib/format';
import type { TripDraft } from '@/lib/state';

export type TripRowProps = {
  trip: TripDraft;
  /** 1-based position, used in accessible names. */
  position: number;
  lengthDays: number | null;
  error?: string;
  onChange: (patch: Partial<Omit<TripDraft, 'id'>>) => void;
  onDelete: () => void;
};

export function TripRow({ trip, position, lengthDays, error, onChange, onDelete }: TripRowProps) {
  return (
    <li
      data-trip-id={trip.id}
      className="@container rounded-control border border-border bg-surface-2 p-4"
      aria-label={`Trip ${position}`}
    >
      <div className="grid grid-cols-1 gap-3 @xs:grid-cols-2">
        <DateField
          label={`Trip ${position} left`}
          value={trip.left}
          onChange={(left) => onChange({ left })}
          invalid={Boolean(error)}
        />
        <DateField
          label={`Trip ${position} returned`}
          value={trip.returned}
          onChange={(returned) => onChange({ returned })}
          invalid={Boolean(error)}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex items-center gap-3">
          <Toggle
            label="Planned"
            checked={trip.planned}
            onChange={(planned) => onChange({ planned })}
          />
          {lengthDays !== null ? <Badge>{plural(lengthDays, 'day')}</Badge> : null}
        </div>
        <Button
          variant="danger"
          icon={<Trash2 size={16} />}
          onClick={onDelete}
          aria-label={`Delete trip ${position}`}
        >
          Delete
        </Button>
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-bad">
          {error}
        </p>
      ) : null}
    </li>
  );
}
