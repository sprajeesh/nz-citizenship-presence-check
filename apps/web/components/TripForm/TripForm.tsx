import { TriangleAlert } from 'lucide-react';
import type { FormEventHandler, ReactNode, Ref } from 'react';
import { Badge } from '@/components/Badge/Badge';
import { Button } from '@/components/Button/Button';
import { Toggle } from '@/components/Toggle/Toggle';
import { plural } from '@/lib/format';

export type TripFormProps = {
  titleId: string;
  mode: 'add' | 'edit';
  formRef: Ref<HTMLFormElement>;
  /** The two date fields, built by the container. */
  departureField: ReactNode;
  returnField: ReactNode;
  planned: boolean;
  onPlannedChange: (planned: boolean) => void;
  /** Length of the trip, or null while the dates are incomplete. */
  days: number | null;
  /** Duplicate/overlap message and the id the date fields point at. */
  conflict?: string;
  conflictId: string;
  warning?: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onCancel: () => void;
};

/** Add/edit trip form body. Presentational: values, validation and saving live in the container. */
export function TripForm({
  titleId,
  mode,
  formRef,
  departureField,
  returnField,
  planned,
  onPlannedChange,
  days,
  conflict,
  conflictId,
  warning,
  onSubmit,
  onCancel,
}: TripFormProps) {
  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <h2 id={titleId} className="text-lg font-semibold leading-7">
          {mode === 'add' ? 'Add a trip' : 'Edit trip'}
        </h2>
        <p className="text-sm text-muted">
          The day you left New Zealand and the day you came back. Planned trips count too.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {departureField}
        {returnField}
      </div>
      <Toggle
        label="Planned trip"
        hint="Turn on for a trip you have not taken yet."
        checked={planned}
        onChange={onPlannedChange}
      />
      {days !== null ? (
        <p className="flex items-center gap-2 text-sm text-muted" aria-live="polite">
          Time away <Badge>{plural(days, 'day')}</Badge>
        </p>
      ) : null}
      {conflict ? (
        <p
          id={conflictId}
          role="alert"
          className="flex items-start gap-2 rounded-control bg-bad-bg p-3 text-sm font-medium text-bad"
        >
          <TriangleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
          {conflict}
        </p>
      ) : null}
      {warning ? (
        <p className="flex items-start gap-2 rounded-control bg-warn-bg p-3 text-sm text-warn">
          <TriangleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
          {warning}
        </p>
      ) : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit">
          {mode === 'add' ? 'Save trip' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
