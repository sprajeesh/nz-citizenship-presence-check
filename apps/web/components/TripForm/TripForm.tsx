import type { FormEventHandler, ReactNode, Ref } from 'react';
import { Badge } from '@/components/Badge/Badge';
import { Button } from '@/components/Button/Button';
import { Callout } from '@/components/Callout/Callout';
import { DialogActions } from '@/components/DialogActions/DialogActions';
import { DialogHeader } from '@/components/DialogHeader/DialogHeader';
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
  /** True when the dates rule out a planned trip (it ends in the past or the return date is missing). */
  plannedDisabled: boolean;
  /** Length of the trip, or null while the dates are incomplete. */
  days: number | null;
  /** Duplicate/overlap message and the id the date fields point at. */
  conflict?: string;
  conflictId: string;
  warning?: string;
  /** True while there is no residence start date, so trips cannot be assessed yet. */
  residenceMissing?: boolean;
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
  plannedDisabled,
  days,
  conflict,
  conflictId,
  warning,
  residenceMissing,
  onSubmit,
  onCancel,
}: TripFormProps) {
  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <DialogHeader
        titleId={titleId}
        title={mode === 'add' ? 'Add a trip' : 'Edit trip'}
        description="The day you left New Zealand and the day you came back. Planned trips count too."
      />
      {residenceMissing ? (
        <Callout>
          You have not entered your residence visa start date yet. You can still save trips, but you
          need that date to see your results.
        </Callout>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        {departureField}
        {returnField}
      </div>
      <Toggle
        label="Planned trip"
        hint={
          plannedDisabled
            ? 'Only trips that end today or later can be planned.'
            : 'Turn on for a trip you have not taken yet.'
        }
        checked={planned}
        onChange={onPlannedChange}
        disabled={plannedDisabled}
      />
      {days !== null ? (
        <p className="flex items-center gap-2 text-sm text-muted" aria-live="polite">
          Time away <Badge>{plural(days, 'day')}</Badge>
        </p>
      ) : null}
      {conflict ? (
        <Callout tone="bad" alert id={conflictId}>
          {conflict}
        </Callout>
      ) : null}
      {warning ? <Callout>{warning}</Callout> : null}
      <DialogActions>
        <Button title="Close without saving this trip" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          title={
            mode === 'add'
              ? 'Add this trip to your travel history'
              : 'Update this trip with these dates'
          }
          variant="primary"
          type="submit"
        >
          {mode === 'add' ? 'Save trip' : 'Save changes'}
        </Button>
      </DialogActions>
    </form>
  );
}
