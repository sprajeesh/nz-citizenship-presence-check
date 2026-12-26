import { Check, CircleAlert, Copy, Layers, X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { Button } from '@/components/Button/Button';
import { DialogActions } from '@/components/DialogActions/DialogActions';
import { DialogHeader } from '@/components/DialogHeader/DialogHeader';
import { TextArea } from '@/components/TextArea/TextArea';
import { Dialog, type DialogBindings } from '@/components/Dialog/Dialog';
import { cn } from '@/lib/cn';
import { plural } from '@/lib/format';
import { rowLabel, type PreviewRow, type PreviewStatus } from '@/lib/importPreview';

export type ImportDialogProps = {
  dialog: DialogBindings;
  text: string;
  preview: PreviewRow[];
  onTextChange: (text: string) => void;
  onImport: () => void;
  onClose: () => void;
};

const EXAMPLE = '12/03/2022, 21/05/2022\n7 Feb 2023 to 14 Aug 2023\n2025-08-16\t2025-10-07';

const STATUS: Record<PreviewStatus, { label: string; icon: ReactNode; tone: string }> = {
  new: { label: 'Will import', icon: <Check size={16} />, tone: 'text-ok' },
  invalid: { label: 'Invalid', icon: <X size={16} />, tone: 'text-bad' },
  duplicate: { label: 'Duplicate', icon: <Copy size={16} />, tone: 'text-warn' },
  overlap: { label: 'Overlap', icon: <Layers size={16} />, tone: 'text-warn' },
  limit: { label: 'Too many', icon: <CircleAlert size={16} />, tone: 'text-warn' },
};

/** Paste (or type) trips, review what was understood, then import. Nothing saves until Import. */
export function ImportDialog({
  dialog,
  text,
  preview,
  onTextChange,
  onImport,
  onClose,
}: ImportDialogProps) {
  const titleId = useId();
  const textId = useId();
  const count = (s: PreviewStatus) => preview.filter((r) => r.status === s).length;
  const ready = count('new');
  const skipped = preview.length - ready;

  return (
    <Dialog bindings={dialog} labelledBy={titleId} size="lg">
      <DialogHeader
        titleId={titleId}
        title="Import trips"
        description="One trip per line: departure date, then return date, separated by a comma, tab, semicolon, “to” or a dash. Dates can be DD/MM/YYYY, 12 Mar 2022 or 2022-03-12. Copied spreadsheet rows and CSV text work too; a header row is ignored."
      />
      <p className="mt-3 text-sm font-medium">Example</p>
      <pre className="mt-1 overflow-x-auto rounded-control bg-bg p-3 font-mono text-sm">
        {EXAMPLE}
      </pre>
      <div className="mt-4">
        <TextArea
          label="Paste your trips"
          value={text}
          onChange={onTextChange}
          rows={6}
          spellCheck={false}
          mono
        />
      </div>
      {preview.length > 0 ? (
        <section aria-labelledby={`${textId}-preview`} className="mt-4">
          <h3 id={`${textId}-preview`} className="text-sm font-semibold">
            Preview
          </h3>
          <p className="text-sm text-muted" aria-live="polite">
            {plural(ready, 'trip')} will be imported
            {skipped > 0 ? `, ${skipped} will be skipped` : ''}.
          </p>
          <ul aria-label="Preview" className="mt-2 flex max-h-56 flex-col gap-1 overflow-y-auto">
            {preview.map((r) => {
              const s = STATUS[r.status];
              return (
                <li
                  key={r.line}
                  className="flex items-start gap-2 rounded-control bg-surface-2 px-3 py-2 text-sm"
                >
                  <span aria-hidden="true" className={cn('mt-0.5', s.tone)}>
                    {s.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="font-medium">
                      {r.status === 'invalid' ? `Line ${r.line}` : rowLabel(r)}
                    </span>
                    {r.message ? <span className="block text-muted">{r.message}</span> : null}
                  </span>
                  <span className={cn('shrink-0 text-xs font-semibold', s.tone)}>{s.label}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      <div className="mt-6">
        <DialogActions>
          <Button title="Close without importing anything" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            title={
              ready === 0
                ? 'Paste at least one valid trip first'
                : 'Add the valid rows to your travel history'
            }
            variant="primary"
            disabled={ready === 0}
            onClick={onImport}
          >
            {ready === 1 ? 'Import 1 trip' : `Import ${ready} trips`}
          </Button>
        </DialogActions>
      </div>
    </Dialog>
  );
}
