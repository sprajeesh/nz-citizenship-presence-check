import { TriangleAlert } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Badge } from '@/components/Badge/Badge';
import { Button } from '@/components/Button/Button';
import { DateField } from '@/components/DateField/DateField';
import { Dialog } from '@/components/Dialog/Dialog';
import { Toggle } from '@/components/Toggle/Toggle';
import { plural } from '@/lib/format';
import type { TripDraft } from '@/lib/state';
import { hasBlockingIssue, tripLength, validateTrip } from '@/lib/trips';

export type TripValues = Pick<TripDraft, 'left' | 'returned' | 'planned'>;

export type TripDialogProps = {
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

/** Add or edit one trip. Values are only handed back on Save, and are never altered. */
export function TripDialog({
  open,
  mode,
  initial,
  others,
  residenceStart,
  onSave,
  onClose,
}: TripDialogProps) {
  const titleId = useId();
  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId}>
      {open ? (
        <TripForm
          titleId={titleId}
          mode={mode}
          initial={initial}
          others={others}
          residenceStart={residenceStart}
          onSave={onSave}
          onClose={onClose}
        />
      ) : null}
    </Dialog>
  );
}

function TripForm({
  titleId,
  mode,
  initial,
  others,
  residenceStart,
  onSave,
  onClose,
}: Omit<TripDialogProps, 'open'> & { titleId: string }) {
  const [values, setValues] = useState<TripValues>(initial);
  const [attempts, setAttempts] = useState(0);
  const saving = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const conflictId = useId();

  const result = validateTrip(values, others, residenceStart);
  const showErrors = attempts > 0;
  const days = tripLength(values);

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

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div>
        <h2 id={titleId} className="text-lg font-semibold leading-7">
          {mode === 'add' ? 'Add a trip' : 'Edit trip'}
        </h2>
        <p className="text-sm text-muted">
          The day you left New Zealand and the day you came back. Planned trips count too.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <DateField
          label="Departure date"
          value={values.left}
          onChange={(left) => setValues((v) => ({ ...v, left }))}
          error={showErrors ? result.left : undefined}
          invalid={showErrors && Boolean(result.conflict)}
          describedByExtra={conflictId}
          required
        />
        <DateField
          label="Return date"
          value={values.returned}
          onChange={(returned) => setValues((v) => ({ ...v, returned }))}
          error={showErrors ? result.returned : undefined}
          invalid={showErrors && Boolean(result.conflict)}
          describedByExtra={conflictId}
          required
        />
      </div>
      <Toggle
        label="Planned trip"
        hint="Turn on for a trip you have not taken yet."
        checked={values.planned}
        onChange={(planned) => setValues((v) => ({ ...v, planned }))}
      />
      {days !== null ? (
        <p className="flex items-center gap-2 text-sm text-muted" aria-live="polite">
          Time away <Badge>{plural(days, 'day')}</Badge>
        </p>
      ) : null}
      {result.conflict &&
      (showErrors || values.left !== initial.left || values.returned !== initial.returned) ? (
        <p
          id={conflictId}
          role="alert"
          className="flex items-start gap-2 rounded-control bg-bad-bg p-3 text-sm font-medium text-bad"
        >
          <TriangleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
          {result.conflict}
        </p>
      ) : null}
      {result.warning ? (
        <p className="flex items-start gap-2 rounded-control bg-warn-bg p-3 text-sm text-warn">
          <TriangleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
          {result.warning}
        </p>
      ) : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" type="submit">
          {mode === 'add' ? 'Save trip' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
