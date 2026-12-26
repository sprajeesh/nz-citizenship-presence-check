'use client';

import { CircleCheck, Plane } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge } from '@/components/Badge/Badge';
import { Callout } from '@/components/Callout/Callout';
import { Card } from '@/components/Card/Card';
import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import { TripList } from '@/components/TripList/TripList';
import { useModalDialog } from '@/containers/DialogContainer/useModalDialog';
import {
  TripDialogContainer,
  type TripValues,
} from '@/containers/TripDialogContainer/TripDialogContainer';
import { ImportTripsContainer } from '@/containers/ImportTripsContainer/ImportTripsContainer';
import type { PlannerApi } from '@/containers/PlannerContainer/usePlannerState';
import { plural } from '@/lib/format';
import { MAX_TRIPS } from '@/lib/state';
import { describeTrip, sortTrips, summarizeTrips, tripIssues, tripLength } from '@/lib/trips';

type Dialog = { mode: 'add' } | { mode: 'edit'; id: string } | null;

const BLANK: TripValues = { left: '', returned: '', planned: false };

/** Travel history: list, add/edit dialog, delete confirmation and import, all on planner state. */
export function TripsContainer({ planner }: { planner: PlannerApi }) {
  const { state, actions } = planner;
  const [dialog, setDialog] = useState<Dialog>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState('');
  const bodyRef = useRef<HTMLDivElement>(null);
  const refocus = useRef(false);

  const sorted = useMemo(() => sortTrips(state.trips), [state.trips]);
  const lengths = useMemo(
    () => Object.fromEntries(state.trips.map((t) => [t.id, tripLength(t)])),
    [state.trips],
  );
  const issues = useMemo(() => tripIssues(state.trips), [state.trips]);
  const summary = useMemo(() => summarizeTrips(state.trips), [state.trips]);

  const editing = dialog?.mode === 'edit' ? state.trips.find((t) => t.id === dialog.id) : undefined;
  const deleting = state.trips.find((t) => t.id === deleteId);
  const full = state.trips.length >= MAX_TRIPS;
  const deleteDialog = useModalDialog(deleting !== undefined, () => setDeleteId(null));

  // When the control that opened a dialog disappears (deleted row, or the empty state turning into
  // a list), focus would fall to <body>. Move it once every dialog has closed, not while the
  // modal is still open and the page behind it is inert.
  const dialogsClosed = dialog === null && deleteId === null && !importing;
  useEffect(() => {
    if (dialogsClosed && refocus.current) {
      refocus.current = false;
      bodyRef.current?.focus();
    }
  }, [dialogsClosed]);

  function save(values: TripValues) {
    if (state.trips.length === 0) refocus.current = true;
    if (editing) {
      actions.updateTrip(editing.id, values);
      setMessage(`Trip updated: ${describeTrip(values)}.`);
    } else {
      actions.addTrip(values);
      setMessage(`Trip added: ${describeTrip(values)}.`);
    }
    setDialog(null);
  }

  function confirmDelete() {
    if (deleting) {
      actions.deleteTrip(deleting.id);
      setMessage(
        deleting.left && deleting.returned
          ? `Trip deleted: ${describeTrip(deleting)}.`
          : 'Trip deleted.',
      );
    }
    refocus.current = true;
    setDeleteId(null);
  }

  return (
    <Card
      title="Travel history"
      description="Time outside New Zealand does not count towards your days. Add every trip since your residence began, plus any you are planning."
      icon={<Plane size={18} />}
      actions={
        state.trips.length > 0 ? <Badge>{plural(state.trips.length, 'trip')}</Badge> : undefined
      }
    >
      <div ref={bodyRef} tabIndex={-1} className="flex flex-col gap-3 focus:outline-none">
        {state.trips.length > 0 && !state.residenceStart ? (
          <Callout>
            Enter your residence visa start date under Residence information to see your results.
          </Callout>
        ) : null}
        <TripList
          trips={sorted}
          lengths={lengths}
          issues={issues}
          summary={summary}
          activeId={editing?.id ?? deleting?.id ?? null}
          onEditTrip={(id) => setDialog({ mode: 'edit', id })}
          onDeleteTrip={setDeleteId}
          onAddTrip={() => setDialog({ mode: 'add' })}
          onImport={() => setImporting(true)}
          disableAdd={full}
        />
        <p
          aria-live="polite"
          className="flex min-h-5 items-center gap-1.5 text-sm font-medium text-ok"
        >
          {message ? (
            <>
              <CircleCheck size={16} aria-hidden="true" />
              {message}
            </>
          ) : null}
        </p>
      </div>
      <TripDialogContainer
        open={dialog !== null}
        mode={dialog?.mode ?? 'add'}
        initial={
          editing
            ? { left: editing.left, returned: editing.returned, planned: editing.planned }
            : BLANK
        }
        others={state.trips.filter((t) => t.id !== editing?.id)}
        residenceStart={state.residenceStart}
        onSave={save}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        dialog={deleteDialog}
        title="Delete this trip?"
        description={
          deleting?.left && deleting.returned
            ? `${describeTrip(deleting)} will be removed and your results will update. Your other trips are not affected.`
            : 'This trip will be removed and your results will update.'
        }
        confirmLabel="Delete trip"
        confirmHint="Remove this trip from your travel history"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
      <ImportTripsContainer
        open={importing}
        existing={state.trips}
        capacity={MAX_TRIPS - state.trips.length}
        onImport={(rows) => {
          if (state.trips.length === 0) refocus.current = true;
          actions.addTrips(rows);
          setMessage(`Imported ${plural(rows.length, 'trip')}.`);
          setImporting(false);
        }}
        onClose={() => setImporting(false)}
      />
    </Card>
  );
}
