import { useEffect, useId, useRef } from 'react';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/Button/Button';
import { formatDate } from '@/lib/format';
import type { ParsedRow } from '@/lib/paste';

export type PasteDialogProps = {
  open: boolean;
  text: string;
  rows: ParsedRow[];
  onTextChange: (text: string) => void;
  onImport: () => void;
  onClose: () => void;
};

export function PasteDialog({
  open,
  text,
  rows,
  onTextChange,
  onImport,
  onClose,
}: PasteDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const textId = useId();
  const valid = rows.filter((r) => !r.error).length;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      if (typeof el.showModal === 'function') el.showModal();
      else el.setAttribute('open', '');
    } else if (!open && el.open) {
      if (typeof el.close === 'function') el.close();
      else el.removeAttribute('open');
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${textId}-title`}
      onClose={onClose}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-card border border-border bg-surface p-6 text-text backdrop:bg-black/60"
    >
      <h2 id={`${textId}-title`} className="text-lg font-semibold">
        Paste trips
      </h2>
      <label htmlFor={textId} className="mt-3 block text-sm text-muted">
        One trip per line, for example <code>12 Mar 2022, 21 May 2022</code>, or CSV with left and
        returned dates.
      </label>
      <textarea
        id={textId}
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        rows={6}
        className="mt-2 w-full rounded-control border border-border-strong bg-bg p-3 font-mono text-sm transition-colors duration-150 hover:border-muted focus-visible:border-accent"
      />
      {rows.length > 0 ? (
        <ul
          aria-label="Preview"
          className="mt-3 flex max-h-48 flex-col gap-1 overflow-y-auto text-sm"
        >
          {rows.map((r) => (
            <li key={r.line} className="flex items-start gap-2">
              <span aria-hidden="true" className={r.error ? 'text-bad' : 'text-ok'}>
                {r.error ? <X size={16} /> : <Check size={16} />}
              </span>
              {r.error ? (
                <span className="text-bad">
                  Line {r.line}: {r.error}
                </span>
              ) : (
                <span>
                  {formatDate(r.left!)} to {formatDate(r.returned!)}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" disabled={valid === 0} onClick={onImport}>
          {valid === 1 ? 'Import 1 trip' : `Import ${valid} trips`}
        </Button>
      </div>
    </dialog>
  );
}
