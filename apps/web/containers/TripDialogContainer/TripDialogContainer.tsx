'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Dialog } from '@/components/Dialog/Dialog';
import { TripForm } from '@/components/TripForm/TripForm';
import { DateFieldContainer } from '@/containers/DateFieldContainer/DateFieldContainer';
import { useModalDialog } from '@/containers/DialogContainer/useModalDialog';
import type { TripDraft } from '@/lib/state';
import { todayIso } from '@/lib/today';
import {
  canBePlanned,
  hasBlockingIssue,
  isFutureTrip,
  tripLength,
  validateTrip,
} from '@/lib/trips';

export type TripValues = Pick<TripDraft, 'left' | 'returned' | 'planned'>;

export type TripDialogContainerProps = {
  open: boolean;
  mode: 'add' | 'edit';
  /** Starting values; ignored while closed. */
  initial: TripValues;
  /** Every other trip, for duplicate and overlap checks. */
  others: TripDraft[];
  residenceStart: string;
  onSave: (values: TripValues) => void;
  onClose: () => void;
};

/** Modal for adding or editing one trip. Values are only handed back on Save, never altered. */
export function TripDialogContainer({ open, onClose, ...form }: TripDialogContainerProps) {
  const titleId = useId();
  const dialog = useModalDialog(open, onClose);
  return (
    <Dialog bindings={dialog} labelledBy={titleId}>
      {/* Mounted only while open, so every opening starts from fresh form state. */}
      {open ? <TripFormContainer titleId={titleId} onClose={onClose} {...form} /> : null}
    </Dialog>
  );
}

function TripFormContainer({
  titleId,
  mode,
  initial,
  others,
  residenceStart,
  onSave,
  onClose,
}: Omit<TripDialogContainerProps, 'open'> & { titleId: string }) {
  const [values, setValues] = useState<TripValues>(initial);
  const [attempts, setAttempts] = useState(0);
  const saving = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const conflictId = useId();

  /** Dates changed: a trip that is wholly in the future becomes planned; any other trip is not. */
  const withDates = (v: TripValues, dates: Partial<TripValues>): TripValues => {
    const next = { ...v, ...dates };
    // Read the day now, not at render, so a dialog left open past midnight is not a day behind.
    return { ...next, planned: isFutureTrip(next.left, next.returned, todayIso()) };
  };

  const result = validateTrip(values, others, residenceStart);
  const showErrors = attempts > 0;
  const edited = values.left !== initial.left || values.returned !== initial.returned;

  // After a failed Save, move focus to the first field that needs attention.
  useEffect(() => {
    if (attempts > 0) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [attempts]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (saving.current) return; // ignore double clicks / double Enter
    if (hasBlockingIssue(result)) {
      setAttempts((n) => n + 1);
      return;
    }
    saving.current = true;
    try {
      onSave(values);
    } catch (error) {
      saving.current = false;
      throw error;
    }
  }

  const conflictShown = showErrors || edited ? result.conflict : undefined;
  const conflictInvalid = showErrors && Boolean(result.conflict);

  return (
    <TripForm
      titleId={titleId}
      mode={mode}
      formRef={formRef}
      departureField={
        <DateFieldContainer
          label="Departure date"
          value={values.left}
          onChange={(left) => setValues((v) => withDates(v, { left }))}
          error={showErrors ? result.left : undefined}
          invalid={conflictInvalid}
          describedByExtra={conflictId}
          required
        />
      }
      returnField={
        <DateFieldContainer
          label="Return date"
          value={values.returned}
          onChange={(returned) => setValues((v) => withDates(v, { returned }))}
          error={showErrors ? result.returned : undefined}
          invalid={conflictInvalid}
          describedByExtra={conflictId}
          required
        />
      }
      planned={values.planned}
      onPlannedChange={(planned) => setValues((v) => ({ ...v, planned }))}
      plannedDisabled={!canBePlanned(values.returned, todayIso()) && !values.planned}
      days={tripLength(values)}
      conflict={conflictShown}
      conflictId={conflictId}
      warning={result.warning}
      residenceMissing={!residenceStart}
      onSubmit={submit}
      onCancel={onClose}
    />
  );
}
