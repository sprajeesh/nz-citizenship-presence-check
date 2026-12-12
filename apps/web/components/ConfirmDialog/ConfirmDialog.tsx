import { useId } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/Button/Button';
import { Dialog, type DialogBindings } from '@/components/Dialog/Dialog';

export type ConfirmDialogProps = {
  dialog: DialogBindings;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Modal confirmation for destructive actions. Cancel is the default; Escape cancels. */
export function ConfirmDialog({
  dialog,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();
  return (
    <Dialog bindings={dialog} labelledBy={titleId} describedBy={descId} size="sm">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-bad-bg text-bad"
        >
          <TriangleAlert size={18} />
        </span>
        <div>
          <h2 id={titleId} className="text-lg font-semibold leading-7">
            {title}
          </h2>
          <p id={descId} className="mt-1 text-sm text-muted">
            {description}
          </p>
        </div>
      </div>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button autoFocus onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="danger-solid" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
