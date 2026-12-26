import { useId } from 'react';
import { Button } from '@/components/Button/Button';
import { Callout } from '@/components/Callout/Callout';
import { Dialog, type DialogBindings } from '@/components/Dialog/Dialog';
import { DialogActions } from '@/components/DialogActions/DialogActions';
import { DialogHeader } from '@/components/DialogHeader/DialogHeader';
import { FileField } from '@/components/FileField/FileField';
import { Panel } from '@/components/Panel/Panel';
import type { ParseResult } from '@/lib/backup';
import { formatDate, plural } from '@/lib/format';

/** "a residence date, 2 trips and your settings": what a restore would replace. */
function describeCurrent(r: { trips: number; hasResidence: boolean; hasSettings: boolean }) {
  const parts = [
    r.hasResidence ? 'a residence date' : null,
    r.trips > 0 ? plural(r.trips, 'trip') : null,
    r.hasSettings ? 'changed settings' : null,
  ].filter(Boolean);
  return parts.join(', ');
}

export type RestoreDialogProps = {
  dialog: DialogBindings;
  fileName: string | null;
  /** Null until a file has been chosen. */
  result: ParseResult | null;
  /** Number of trips in the plan that a restore would replace; null when there is no plan. */
  replacing: { trips: number; hasResidence: boolean; hasSettings: boolean } | null;
  confirming: boolean;
  onFile: (file: File) => void;
  onContinue: () => void;
  onBack: () => void;
  onRestore: () => void;
  onClose: () => void;
};

/** Choose a backup, check what is in it, and only then replace the plan. */
export function RestoreDialog({
  dialog,
  fileName,
  result,
  replacing,
  confirming,
  onFile,
  onContinue,
  onBack,
  onRestore,
  onClose,
}: RestoreDialogProps) {
  const titleId = useId();
  const descId = useId();
  const ok = result?.ok ? result.backup : null;
  const s = ok?.state;
  const trips = s?.trips ?? [];
  const sorted = [...trips].sort((a, b) => a.left.localeCompare(b.left));

  return (
    <Dialog bindings={dialog} labelledBy={titleId} describedBy={descId} size="lg">
      <DialogHeader
        titleId={titleId}
        title={confirming ? 'Replace your current plan?' : 'Restore a backup'}
        descriptionId={descId}
        description={
          confirming
            ? 'Restoring replaces your whole plan: residence date, trips and settings. It does not merge with what you have now. This cannot be undone, so download a backup of your current plan first if you want to keep it.'
            : 'Choose a backup file you downloaded from this planner. It is read in your browser, checked, and shown below. Nothing changes until you confirm.'
        }
      />
      {confirming && ok && s ? (
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
          <li>Now: {replacing ? describeCurrent(replacing) : 'nothing'} will be removed.</li>
          <li>
            Backup: {plural(trips.length, 'trip')}
            {s.residenceStart ? `, residence from ${formatDate(s.residenceStart)}` : ''}.
          </li>
        </ul>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          <FileField
            label="Backup file"
            accept=".json,application/json"
            hint="A .json file made by “Download backup”."
            onFile={onFile}
          />
          {fileName ? (
            <p className="text-sm text-muted" aria-live="polite">
              Selected: {fileName}
            </p>
          ) : null}
          {result && !result.ok ? (
            <div role="alert" className="flex flex-col gap-2">
              <Callout tone="bad">
                This backup cannot be restored, so nothing was changed. Fix or replace the file and
                choose it again.
              </Callout>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {result.errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {ok && s ? (
            <Panel as="section" aria-label="Backup contents" className="text-sm">
              <h3 className="font-semibold">This backup contains</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                <li>
                  Residence start:{' '}
                  {s.residenceStart ? formatDate(s.residenceStart, 'long') : 'not set'}
                </li>
                <li>
                  {plural(trips.length, 'trip')}
                  {ok.planned > 0 ? ` (${ok.planned} planned)` : ''}
                  {sorted.length > 0
                    ? `, from ${formatDate(sorted[0]!.left)} to ${formatDate(
                        sorted.reduce((m, t) => (t.returned > m ? t.returned : m), ''),
                      )}`
                    : ''}
                </li>
                <li>
                  Settings: {s.settings.strictCounting ? 'strict' : 'standard'} counting,{' '}
                  {plural(s.settings.buffer, 'day')} buffer, {s.settings.months} month window
                </li>
                {ok.exportedAt ? <li>Made on {formatDate(ok.exportedAt)}</li> : null}
              </ul>
              {replacing ? (
                <p className="mt-2 font-medium">
                  Restoring will replace your current plan ({describeCurrent(replacing)}).
                </p>
              ) : (
                <p className="mt-2 text-muted">You have no plan yet, so nothing is replaced.</p>
              )}
            </Panel>
          ) : null}
        </div>
      )}
      <div className="mt-6">
        <DialogActions>
          {confirming ? (
            <>
              <Button title="Return to the backup preview" autoFocus onClick={onBack}>
                Back
              </Button>
              <Button
                title="Overwrite your current plan with this backup"
                variant="danger-solid"
                onClick={onRestore}
              >
                Replace my plan
              </Button>
            </>
          ) : (
            <>
              <Button title="Close and keep your current plan" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button
                title={
                  !ok
                    ? 'Choose a valid backup file first'
                    : replacing
                      ? 'Review before replacing your plan'
                      : 'Load the plan from this backup'
                }
                variant="primary"
                disabled={!ok}
                onClick={replacing ? onContinue : onRestore}
              >
                {replacing ? 'Continue' : 'Restore backup'}
              </Button>
            </>
          )}
        </DialogActions>
      </div>
    </Dialog>
  );
}
